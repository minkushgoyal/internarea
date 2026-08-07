import { useLanguage } from "@/context/LanguageContext";
import { LanguageCode, languages } from "@/i18n/translations";
import React, { ChangeEvent, useState } from "react";

const LanguageSelector = () => {
  const { language, setLanguage, t } = useLanguage();
  const [isChanging, setIsChanging] = useState(false);

  const handleChange = async (event: ChangeEvent<HTMLSelectElement>) => {
    try {
      setIsChanging(true);
      await setLanguage(event.target.value as LanguageCode);
    } finally {
      setIsChanging(false);
    }
  };

  return (
    <label className="text-sm text-gray-700 flex items-center gap-2">
      <span className="hidden lg:inline">{t("language")}</span>
      <select
        value={language}
        onChange={handleChange}
        disabled={isChanging}
        className="rounded-md border border-gray-300 bg-white px-2 py-1 text-gray-700"
      >
        {Object.entries(languages).map(([code, label]) => (
          <option key={code} value={code}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
};

export default LanguageSelector;
