import { API_URL } from "@/config/api";
import axios from "axios";
import { Loader2, Mail } from "lucide-react";
import React, { FormEvent, useState } from "react";

const ForgotPassword = () => {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      setIsLoading(true);
      const res = await axios.post(`${API_URL}/auth/forgot-password`, {
        emailOrPhone,
      });
      setMessage(res.data.message || "Password reset successfully.");
      setEmailOrPhone("");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(error.response?.data?.error || "Unable to reset password.");
      } else {
        setError("Unable to reset password.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <Mail className="h-7 w-7 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Forgot Password
              </h1>
              <p className="text-sm text-gray-500">
                Request one reset per day by email or phone.
              </p>
            </div>
          </div>

          {message && (
            <div className="mb-4 rounded-lg bg-green-50 p-3 text-green-700">
              {message}
            </div>
          )}
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              value={emailOrPhone}
              onChange={(event) => setEmailOrPhone(event.target.value)}
              placeholder="Email or phone"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Sending reset...
                </span>
              ) : (
                "Reset Password"
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};

export default ForgotPassword;
