import { API_URL } from "@/config/api";
import axios from "axios";
import { Loader2, User } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";

export default function Users() {
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setIsLoading(true);
        setError("");
        const res = await axios.get(`${API_URL}/application`);
        setApplications(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error(error);
        setError("Unable to load users.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const users = useMemo(() => {
    const map = new Map<string, any>();

    applications.forEach((application) => {
      const user = application.user;
      if (!user) return;

      const key = user.email || user.uid || user.name;
      if (!key || map.has(key)) return;

      map.set(key, {
        name: user.name || "Unknown user",
        email: user.email || "No email",
        photo: user.photo,
        applications: applications.filter((item) => {
          const itemUser = item.user || {};
          return (itemUser.email || itemUser.uid || itemUser.name) === key;
        }).length,
      });
    });

    return Array.from(map.values());
  }, [applications]);

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200 px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">Users</h1>
            <p className="mt-1 text-sm text-gray-500">
              Users inferred from submitted applications.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Applications
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading && (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-600">
                      <div className="flex items-center justify-center">
                        <Loader2 className="h-5 w-5 animate-spin mr-2 text-blue-600" />
                        Loading users...
                      </div>
                    </td>
                  </tr>
                )}
                {!isLoading && error && (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-red-600">
                      {error}
                    </td>
                  </tr>
                )}
                {!isLoading && !error && users.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                      No users found.
                    </td>
                  </tr>
                )}
                {!isLoading && !error && users.map((item) => (
                  <tr key={`${item.email}-${item.name}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                          {item.photo ? (
                            <img src={item.photo} alt={item.name} className="h-full w-full object-cover" />
                          ) : (
                            <User className="h-5 w-5 text-gray-600" />
                          )}
                        </div>
                        <span className="ml-4 text-sm font-medium text-gray-900">
                          {item.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.applications}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
