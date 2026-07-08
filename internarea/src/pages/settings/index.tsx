import { Bell, Palette, Shield, User } from "lucide-react";
import React from "react";

export default function Settings() {
  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500">
            Admin profile, theme, notification, and account preferences.
          </p>
        </div>

        <div className="space-y-6">
          <section className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <User className="h-6 w-6 text-blue-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Profile settings
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                className="text-black border border-gray-300 rounded-lg px-4 py-2"
                defaultValue="Admin"
                aria-label="Admin name"
              />
              <input
                className="text-black border border-gray-300 rounded-lg px-4 py-2"
                defaultValue="admin@internarea.local"
                aria-label="Admin email"
              />
            </div>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Palette className="h-6 w-6 text-purple-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Theme placeholder
              </h2>
            </div>
            <p className="text-gray-600">
              Theme switching can be connected later. The current admin theme is
              the default light dashboard theme.
            </p>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Bell className="h-6 w-6 text-green-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Notifications
              </h2>
            </div>
            <label className="flex items-center gap-3 text-gray-700">
              <input type="checkbox" defaultChecked className="h-4 w-4" />
              Notify admin when new applications arrive
            </label>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="h-6 w-6 text-red-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Account settings
              </h2>
            </div>
            <p className="text-gray-600">
              Admin login currently uses the existing backend credential check.
              Replace it with hashed database-backed auth before production use.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
