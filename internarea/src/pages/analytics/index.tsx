import { API_URL } from "@/config/api";
import axios from "axios";
import { BarChart3, Briefcase, FileText, GraduationCap, Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";

export default function Analytics() {
  const [stats, setStats] = useState({
    internships: 0,
    jobs: 0,
    applications: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);
        setError("");
        const [internshipsRes, jobsRes, applicationsRes] = await Promise.all([
          axios.get(`${API_URL}/internship`),
          axios.get(`${API_URL}/job`),
          axios.get(`${API_URL}/application`),
        ]);

        setStats({
          internships: Array.isArray(internshipsRes.data) ? internshipsRes.data.length : 0,
          jobs: Array.isArray(jobsRes.data) ? jobsRes.data.length : 0,
          applications: Array.isArray(applicationsRes.data) ? applicationsRes.data.length : 0,
        });
      } catch (error) {
        console.error(error);
        setError("Unable to load analytics.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    { label: "Total Internships", value: stats.internships, icon: GraduationCap, color: "bg-purple-600" },
    { label: "Total Jobs", value: stats.jobs, icon: Briefcase, color: "bg-green-600" },
    { label: "Total Applications", value: stats.applications, icon: FileText, color: "bg-blue-600" },
  ];

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
              <p className="text-sm text-gray-500">
                Live counts from internship, job, and application APIs.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-100 text-red-700 rounded-lg p-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map((card) => (
            <div key={card.label} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">
                    {isLoading ? (
                      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                    ) : (
                      card.value
                    )}
                  </p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <card.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
