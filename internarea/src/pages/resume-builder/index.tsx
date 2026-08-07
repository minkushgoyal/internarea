import { API_URL } from "@/config/api";
import { selectuser } from "@/Feature/Userslice";
import { runRazorpayCheckout } from "@/utils/razorpay";
import axios from "axios";
import { FileText, Loader2 } from "lucide-react";
import React, { FormEvent, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

type ResumeForm = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  education: string;
  skills: string;
  experience: string;
  projects: string;
};

const initialForm: ResumeForm = {
  fullName: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
  education: "",
  skills: "",
  experience: "",
  projects: "",
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || fallback;
  }
  return fallback;
};

const ResumeBuilder = () => {
  const user = useSelector(selectuser);
  const [formData, setFormData] = useState<ResumeForm>(initialForm);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"form" | "otp" | "payment" | "done">("form");
  const [isLoading, setIsLoading] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");

  const userId = user?.uid || user?.email;
  const email = formData.email || user?.email;

  const updateField = (field: keyof ResumeForm, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const requestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!userId || !email) {
      toast.error("Please sign in and provide an email.");
      return;
    }

    try {
      setIsLoading(true);
      await axios.post(`${API_URL}/resume/request-otp`, { userId, email });
      toast.success("OTP sent to email.");
      setStep("otp");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to send OTP."));
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async () => {
    try {
      setIsLoading(true);
      await axios.post(`${API_URL}/resume/verify-otp`, { userId, otp });
      toast.success("OTP verified.");
      setStep("payment");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to verify OTP."));
    } finally {
      setIsLoading(false);
    }
  };

  const generateResume = async ({
    orderId,
    paymentId,
    signature,
  }: {
    orderId: string;
    paymentId: string;
    signature: string;
  }) => {
    const res = await axios.post(`${API_URL}/resume/generate`, {
      userId,
      email,
      formData,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    });
    setResumeUrl(res.data.resume.pdfDataUrl);
    setStep("done");
    toast.success("Resume generated and attached to profile.");
  };

  const startPayment = async () => {
    try {
      setIsLoading(true);
      const res = await axios.post(`${API_URL}/resume/order`, { userId });
      const { order } = res.data;

      if (order.development || !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
        await generateResume({
          orderId: order.id,
          paymentId: `pay_resume_dev_${Date.now()}`,
          signature: "development",
        });
        return;
      }

      await runRazorpayCheckout({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "InterArea",
        description: "Professional Resume Builder",
        order_id: order.id,
        prefill: {
          name: formData.fullName || user?.name,
          email,
        },
        theme: { color: "#2563eb" },
        handler: async (response) => {
          await generateResume({
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
          });
        },
      });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to complete payment."));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Resume Builder</h1>
              <p className="text-gray-600">Premium professional PDF resume for ₹50.</p>
            </div>
          </div>

          {step === "form" && (
            <form onSubmit={requestOtp} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(formData).map(([field, value]) => (
                <div
                  key={field}
                  className={["summary", "education", "skills", "experience", "projects"].includes(field) ? "md:col-span-2" : ""}
                >
                  <label className="block text-sm font-medium capitalize text-gray-700 mb-1">
                    {field.replace(/([A-Z])/g, " $1")}
                  </label>
                  {["summary", "education", "skills", "experience", "projects"].includes(field) ? (
                    <textarea
                      value={value}
                      onChange={(event) => updateField(field as keyof ResumeForm, event.target.value)}
                      className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                      required
                    />
                  ) : (
                    <input
                      value={value}
                      onChange={(event) => updateField(field as keyof ResumeForm, event.target.value)}
                      className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  )}
                </div>
              ))}
              <button
                type="submit"
                disabled={isLoading}
                className="md:col-span-2 rounded-lg bg-blue-600 px-4 py-3 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : "Send OTP"}
              </button>
            </form>
          )}

          {step === "otp" && (
            <div className="space-y-4">
              <input
                value={otp}
                onChange={(event) => setOtp(event.target.value)}
                placeholder="Enter OTP"
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={verifyOtp}
                disabled={isLoading}
                className="rounded-lg bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? "Verifying..." : "Verify OTP"}
              </button>
            </div>
          )}

          {step === "payment" && (
            <div className="rounded-xl bg-blue-50 p-5">
              <h2 className="font-semibold text-gray-900">Payment required</h2>
              <p className="text-gray-600 mt-1">
                Pay ₹50 with Razorpay to generate and attach your PDF resume.
              </p>
              <button
                type="button"
                onClick={startPayment}
                disabled={isLoading}
                className="mt-4 rounded-lg bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? "Processing..." : "Pay ₹50"}
              </button>
            </div>
          )}

          {step === "done" && (
            <div className="rounded-xl bg-green-50 p-5 text-green-800">
              <h2 className="font-semibold">Resume generated successfully.</h2>
              <a
                href={resumeUrl}
                download="interarea-resume.pdf"
                className="mt-3 inline-block rounded-lg bg-green-600 px-5 py-2 text-white"
              >
                Download Resume
              </a>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default ResumeBuilder;
