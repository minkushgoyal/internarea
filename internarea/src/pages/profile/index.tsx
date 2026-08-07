import { selectuser } from "@/Feature/Userslice";
import { API_URL } from "@/config/api";
import axios from "axios";
import { ExternalLink, FileText, Mail, Monitor, User } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
interface User {
  name: string;
  email: string;
  photo: string;
}
const index = () => {
  // const [user, setuser] = useState<User | null>({
  //   name: "Rahul",
  //   email: "xyz@gmail.com",
  //   photo:
  //     "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=faces",
  // });
  const user=useSelector(selectuser)
  const [resume, setResume] = useState<any>(null);
  const [loginHistory, setLoginHistory] = useState<any[]>([]);

  useEffect(() => {
    const userId = user?.uid || user?.email;
    if (!userId) return;

    const fetchProfileExtras = async () => {
      try {
        const [resumeRes, historyRes] = await Promise.all([
          axios.get(`${API_URL}/resume/active/${encodeURIComponent(userId)}`),
          axios.get(`${API_URL}/auth/login-history/${encodeURIComponent(userId)}`),
        ]);
        setResume(resumeRes.data);
        setLoginHistory(Array.isArray(historyRes.data) ? historyRes.data : []);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfileExtras();
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Profile Header */}
          <div className="relative h-32 bg-gradient-to-r from-blue-500 to-blue-600">
            <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
              {user?.photo ? (
                <img
                  src={user?.photo}
                  alt={user?.name}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-white shadow-lg bg-gray-200 flex items-center justify-center">
                  <User className="h-12 w-12 text-gray-400" />
                </div>
              )}
            </div>
          </div>

          {/* Profile Content */}
          <div className="pt-16 pb-8 px-6">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
              <div className="mt-2 flex items-center justify-center text-gray-500">
                <Mail className="h-4 w-4 mr-2" />
                <span>{user?.email}</span>
              </div>
            </div>

            {/* Profile Details */}
            <div className="space-y-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <span className="text-blue-600 font-semibold text-2xl">
                    0
                  </span>
                  <p className="text-blue-600 text-sm mt-1">
                    Active Applications
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <span className="text-green-600 font-semibold text-2xl">
                    0
                  </span>
                  <p className="text-green-600 text-sm mt-1">
                    Accepted Applications
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                <Link
                  href="/userapplication"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  View Applications
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
                <Link
                  href="/resume-builder"
                  className="inline-flex items-center px-6 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors duration-200"
                >
                  Resume Builder
                  <FileText className="ml-2 h-4 w-4" />
                </Link>
              </div>

              {resume && (
                <div className="rounded-lg bg-purple-50 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-purple-900">
                        Active Resume Attached
                      </p>
                      <p className="text-sm text-purple-700">
                        This resume is automatically attached to new applications.
                      </p>
                    </div>
                    <a
                      href={resume.pdfDataUrl}
                      download="interarea-resume.pdf"
                      className="rounded-lg bg-purple-600 px-4 py-2 text-white"
                    >
                      Download
                    </a>
                  </div>
                </div>
              )}

              <div className="rounded-lg bg-gray-50 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Monitor className="h-5 w-5 text-gray-600" />
                  <p className="font-semibold text-gray-900">Login History</p>
                </div>
                {loginHistory.length === 0 ? (
                  <p className="text-sm text-gray-500">No login history yet.</p>
                ) : (
                  <div className="space-y-2">
                    {loginHistory.slice(0, 5).map((item) => (
                      <div key={item._id} className="text-sm text-gray-600">
                        {item.browser || "Unknown browser"} on{" "}
                        {item.operatingSystem || "Unknown OS"} ·{" "}
                        {item.device || "Unknown device"} ·{" "}
                        {item.loginTime
                          ? new Date(item.loginTime).toLocaleString()
                          : "Unknown time"}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default index;
