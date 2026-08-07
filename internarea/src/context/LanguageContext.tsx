import { API_URL } from "@/config/api";
import { selectuser } from "@/Feature/Userslice";
import axios from "axios";
import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { LanguageCode, translations } from "@/i18n/translations";

type LanguageContextValue = {
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => Promise<void>;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: async () => {},
  t: (key) => translations.en[key] || key,
});

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const user = useSelector(selectuser);
  const [language, setLanguageState] = useState<LanguageCode>("en");

  useEffect(() => {
    const savedLanguage = localStorage.getItem("interarea-language") as LanguageCode | null;
    if (savedLanguage && translations[savedLanguage]) {
      setLanguageState(savedLanguage);
      document.documentElement.lang = savedLanguage;
    }
  }, []);

  const setLanguage = async (nextLanguage: LanguageCode) => {
    const userId = user?.uid || user?.email;

    if (nextLanguage === "fr") {
      if (!userId || !user?.email) {
        toast.error(t("Please sign in with email before switching to French."));
        return;
      }

      const request = await axios.post(`${API_URL}/language/preference`, {
        userId,
        email: user.email,
        language: nextLanguage,
      });

      if (request.data.requiresOtp) {
        const otp = window.prompt(t("Enter the OTP sent to your registered email"));
        if (!otp) return;

        await axios.post(`${API_URL}/language/verify`, {
          userId,
          email: user.email,
          language: nextLanguage,
          otp,
        });
      }
    } else if (userId) {
      await axios.post(`${API_URL}/language/preference`, {
        userId,
        email: user?.email,
        language: nextLanguage,
      });
    }

    localStorage.setItem("interarea-language", nextLanguage);
    document.documentElement.lang = nextLanguage;
    setLanguageState(nextLanguage);
    toast.success(t("Language updated."));
  };

  const t = (key: string) => translations[language]?.[key] || translations.en[key] || key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
