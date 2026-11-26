"use client";

import React, { useState } from "react";
import { User, Bell, Shield, Settings, Save } from "lucide-react";

export default function CollegeSettingsPage() {
  const [activeTab, setActiveTab] = useState("account");
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const [accountSettings, setAccountSettings] = useState({
    name: "Admin User",
    email: "admin@college.edu",
    phone: "+91 9876543210",
    timezone: "Asia/Kolkata",
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailAlerts: true,
    whatsappAlerts: true,
    applicationUpdates: true,
    marketingEmails: false,
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactor: false,
    sessionTimeout: "30",
  });

  const handleAccountChange = (e) => {
    const { name, value } = e.target;
    setAccountSettings((prev) => ({ ...prev, [name]: value }));
  };

  const handleNotificationToggle = (key) => {
    setNotificationSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSecurityChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSecuritySettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSuccessMsg("Settings saved successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    }, 1000);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
          <Settings className="h-6 w-6 text-gray-700 animate-spin-slow" /> Settings
        </h1>
        <p className="text-sm text-gray-500 font-medium mt-1">
          Manage your account preferences, notification channels, and security settings
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Navigation Sidebar */}
        <div className="w-full md:w-64 flex flex-row md:flex-col gap-1 bg-white p-2 rounded-xl border border-gray-100 h-fit">
          <button
            onClick={() => setActiveTab("account")}
            className={`flex items-center gap-3 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all w-full ${
              activeTab === "account"
                ? "bg-blue-50 text-blue-600"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <User className="h-4 w-4" />
            Account Settings
          </button>
          <button
            onClick={() => setActiveTab("notifications")}
            className={`flex items-center gap-3 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all w-full ${
              activeTab === "notifications"
                ? "bg-blue-50 text-blue-600"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Bell className="h-4 w-4" />
            Notifications
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`flex items-center gap-3 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all w-full ${
              activeTab === "security"
                ? "bg-blue-50 text-blue-600"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Shield className="h-4 w-4" />
            Security
          </button>
        </div>

        {/* Settings Content Area */}
        <div className="flex-1 bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          {activeTab === "account" && (
            <form onSubmit={handleSave} className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
                Account Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={accountSettings.name}
                    onChange={handleAccountChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={accountSettings.email}
                    onChange={handleAccountChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={accountSettings.phone}
                    onChange={handleAccountChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Timezone
                  </label>
                  <select
                    name="timezone"
                    value={accountSettings.timezone}
                    onChange={handleAccountChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 pt-6">
                <span className="text-emerald-600 text-sm font-semibold">{successMsg}</span>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold text-sm transition-all"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}

          {activeTab === "notifications" && (
            <form onSubmit={handleSave} className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
                Notification Preferences
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-gray-50">
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">Email Alerts</h4>
                    <p className="text-xs text-gray-500">Receive system alerts via email</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationSettings.emailAlerts}
                    onChange={() => handleNotificationToggle("emailAlerts")}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-50">
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">WhatsApp Alerts</h4>
                    <p className="text-xs text-gray-500">Receive lead updates and chat messages on WhatsApp</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationSettings.whatsappAlerts}
                    onChange={() => handleNotificationToggle("whatsappAlerts")}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-50">
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">Application Updates</h4>
                    <p className="text-xs text-gray-500">Get notified when a student submits an application</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationSettings.applicationUpdates}
                    onChange={() => handleNotificationToggle("applicationUpdates")}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">Marketing Emails</h4>
                    <p className="text-xs text-gray-500">Receive periodic updates, newsletters, and system reports</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationSettings.marketingEmails}
                    onChange={() => handleNotificationToggle("marketingEmails")}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 pt-6">
                <span className="text-emerald-600 text-sm font-semibold">{successMsg}</span>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold text-sm transition-all"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? "Saving..." : "Save Preferences"}
                </button>
              </div>
            </form>
          )}

          {activeTab === "security" && (
            <form onSubmit={handleSave} className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
                Security & Authentication
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-gray-50">
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">Two-Factor Authentication</h4>
                    <p className="text-xs text-gray-500">Enhance account security with a secondary verification code</p>
                  </div>
                  <input
                    type="checkbox"
                    name="twoFactor"
                    checked={securitySettings.twoFactor}
                    onChange={handleSecurityChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Session Timeout (Minutes)
                  </label>
                  <select
                    name="sessionTimeout"
                    value={securitySettings.sessionTimeout}
                    onChange={handleSecurityChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  >
                    <option value="15">15 Minutes</option>
                    <option value="30">30 Minutes</option>
                    <option value="60">1 Hour</option>
                    <option value="120">2 Hours</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 pt-6">
                <span className="text-emerald-600 text-sm font-semibold">{successMsg}</span>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold text-sm transition-all"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
