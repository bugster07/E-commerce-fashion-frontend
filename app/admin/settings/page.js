
"use client";

import { useState } from "react";
import {
  Settings,
  Store,
  IndianRupee,
  Bell,
  ShieldCheck,
  User,
  Save,
  Camera,
  Mail,
  Lock,
  Globe,
  Percent,
  ShoppingBag,
  AlertTriangle,
} from "lucide-react";

const tabs = [
  { id: "general", label: "General", icon: Store },
  { id: "commission", label: "Commission", icon: IndianRupee },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "profile", label: "Admin Profile", icon: User },
];

function SectionHeading({ title, description }) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <p className="mt-1 text-sm text-gray-500">{description}</p>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition ${
        checked ? "bg-red-600" : "bg-gray-300"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${
          checked ? "left-6" : "left-1"
        }`}
      />
    </button>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
      />
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");
  const [saved, setSaved] = useState(false);

  const [general, setGeneral] = useState({
    storeName: "Styla",
    email: "support@styla.com",
    phone: "+91 98765 43210",
    currency: "INR",
    timezone: "Asia/Kolkata",
    maintenance: false,
  });

  const [commission, setCommission] = useState({
    defaultRate: "10",
    minimumPayout: "500",
    payoutCycle: "Weekly",
    autoApprove: false,
  });

  const [notifications, setNotifications] = useState({
    newVendor: true,
    newOrder: true,
    payoutRequest: true,
    lowStock: false,
    customerMessage: true,
    weeklyReport: false,
  });

  const [security, setSecurity] = useState({
    twoFactor: true,
    loginAlert: true,
    sessionTimeout: "30",
  });

  const [profile, setProfile] = useState({
    name: "Super Admin",
    email: "admin@styla.com",
    phone: "+91 98765 43210",
  });

  const updateGeneral = (key, value) => {
    setGeneral((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const updateCommission = (key, value) => {
    setCommission((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const updateNotifications = (key, value) => {
    setNotifications((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const updateSecurity = (key, value) => {
    setSecurity((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const updateProfile = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const activeTabData = tabs.find((tab) => tab.id === activeTab);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Settings className="text-red-600" size={24} />
          <h1 className="text-2xl font-bold text-gray-900">
            Settings
          </h1>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Manage your marketplace preferences and admin configuration.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        {/* Sidebar */}
        <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
          <p className="px-3 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Settings Menu
          </p>

          <div className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSaved(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-red-50 text-red-600"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-7 flex items-center justify-between border-b border-gray-100 pb-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {activeTabData.label} Settings
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Configure your {activeTabData.label.toLowerCase()} preferences.
              </p>
            </div>
            <span className="rounded-lg bg-red-50 p-3 text-red-600">
              {(() => {
                const Icon = activeTabData.icon;
                return <Icon size={21} />;
              })()}
            </span>
          </div>

          {/* General */}
          {activeTab === "general" && (
            <div className="space-y-6">
              <SectionHeading
                title="Marketplace Information"
                description="Update your basic marketplace details."
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Marketplace Name"
                  value={general.storeName}
                  onChange={(e) => updateGeneral("storeName", e.target.value)}
                />
                <Field
                  label="Support Email"
                  value={general.email}
                  onChange={(e) => updateGeneral("email", e.target.value)}
                  type="email"
                />
                <Field
                  label="Contact Number"
                  value={general.phone}
                  onChange={(e) => updateGeneral("phone", e.target.value)}
                />

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Currency
                  </label>
                  <select
                    value={general.currency}
                    onChange={(e) => updateGeneral("currency", e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-500"
                  >
                    <option value="INR">INR - Indian Rupee</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Timezone
                  </label>
                  <select
                    value={general.timezone}
                    onChange={(e) => updateGeneral("timezone", e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-500"
                  >
                    <option value="Asia/Kolkata">India (Asia/Kolkata)</option>
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">New York</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-red-100 bg-red-50/50 p-4">
                <div className="flex gap-3">
                  <AlertTriangle className="mt-0.5 text-red-600" size={20} />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Maintenance Mode
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Temporarily disable marketplace access.
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={general.maintenance}
                  onChange={(value) => updateGeneral("maintenance", value)}
                />
              </div>
            </div>
          )}

          {/* Commission */}
          {activeTab === "commission" && (
            <div className="space-y-6">
              <SectionHeading
                title="Commission Configuration"
                description="Set default marketplace commission and payout preferences."
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Default Commission Rate (%)"
                  value={commission.defaultRate}
                  onChange={(e) => updateCommission("defaultRate", e.target.value)}
                  type="number"
                />
                <Field
                  label="Minimum Payout Amount (₹)"
                  value={commission.minimumPayout}
                  onChange={(e) => updateCommission("minimumPayout", e.target.value)}
                  type="number"
                />

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Payout Cycle
                  </label>
                  <select
                    value={commission.payoutCycle}
                    onChange={(e) => updateCommission("payoutCycle", e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-500"
                  >
                    <option>Daily</option>
                    <option>Weekly</option>
                    <option>Bi-weekly</option>
                    <option>Monthly</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-gray-100 p-4">
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Auto-approve Payouts
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Automatically approve eligible vendor payout requests.
                  </p>
                </div>
                <Toggle
                  checked={commission.autoApprove}
                  onChange={(value) => updateCommission("autoApprove", value)}
                />
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <div className="space-y-5">
              <SectionHeading
                title="Notification Preferences"
                description="Choose which marketplace events should trigger notifications."
              />

              {[
                ["newVendor", "New Vendor Registration", "When a vendor applies to join."],
                ["newOrder", "New Order Received", "When a customer places an order."],
                ["payoutRequest", "Payout Requests", "When a vendor requests a payout."],
                ["lowStock", "Low Stock Alerts", "When product inventory is running low."],
                ["customerMessage", "Customer Messages", "When a customer sends a message."],
                ["weeklyReport", "Weekly Reports", "Receive weekly marketplace summaries."],
              ].map(([key, title, description]) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-4 border-b border-gray-100 pb-5 last:border-0"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {title}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">{description}</p>
                  </div>
                  <Toggle
                    checked={notifications[key]}
                    onChange={(value) => updateNotifications(key, value)}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Security */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <SectionHeading
                title="Security Settings"
                description="Manage account security preferences."
              />

              <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-5">
                <div className="flex gap-3">
                  <ShieldCheck className="text-red-600" size={20} />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Two-Factor Authentication
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Require an additional verification step during login.
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={security.twoFactor}
                  onChange={(value) => updateSecurity("twoFactor", value)}
                />
              </div>

              <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-5">
                <div className="flex gap-3">
                  <Bell className="text-red-600" size={20} />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Login Alerts
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Get notified about new account login activity.
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={security.loginAlert}
                  onChange={(value) => updateSecurity("loginAlert", value)}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Session Timeout
                </label>
                <select
                  value={security.sessionTimeout}
                  onChange={(e) => updateSecurity("sessionTimeout", e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-500"
                >
                  <option value="15">15 Minutes</option>
                  <option value="30">30 Minutes</option>
                  <option value="60">1 Hour</option>
                  <option value="120">2 Hours</option>
                </select>
              </div>

              <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
                <p className="text-sm font-semibold text-orange-800">
                  Security Reminder
                </p>
                <p className="mt-1 text-xs leading-5 text-orange-700">
                  These controls are currently UI preferences. Actual
                  authentication, session expiry and two-factor enforcement
                  must be implemented by the backend.
                </p>
              </div>
            </div>
          )}

          {/* Profile */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <SectionHeading
                title="Admin Profile"
                description="Manage your administrator account information."
              />

              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-red-600">
                  SA
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Admin Avatar</p>
                  <p className="mt-1 text-xs text-gray-400">
                    Profile image upload is not connected yet.
                  </p>
                  <button
                    type="button"
                    disabled
                    className="mt-2 flex cursor-not-allowed items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-400"
                  >
                    <Camera size={15} />
                    Upload Photo
                  </button>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Full Name"
                  value={profile.name}
                  onChange={(e) => updateProfile("name", e.target.value)}
                />
                <Field
                  label="Email Address"
                  value={profile.email}
                  onChange={(e) => updateProfile("email", e.target.value)}
                  type="email"
                />
                <Field
                  label="Phone Number"
                  value={profile.phone}
                  onChange={(e) => updateProfile("phone", e.target.value)}
                />
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <div className="flex items-center gap-2">
                  <Lock size={18} className="text-red-600" />
                  <p className="text-sm font-semibold text-gray-800">
                    Password & Account Access
                  </p>
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Password change and account access management will be
                  connected to the authentication API.
                </p>
              </div>
            </div>
          )}

          {/* Save */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-6">
            <p className="text-xs text-gray-400">
              Review your changes before saving.
            </p>

            <button
              onClick={handleSave}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              <Save size={17} />
              Save Changes
            </button>
          </div>

          {saved && (
            <div className="mt-4 rounded-lg border border-green-100 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
              Settings saved in the current page state.
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
        <p className="text-sm font-semibold text-orange-800">
          Demo Settings
        </p>
        <p className="mt-1 text-xs leading-5 text-orange-700">
          Settings currently update only in frontend React state. They reset
          when the page is refreshed. Connect backend APIs to persist settings
          and enforce commission, maintenance, notification and security rules.
        </p>
      </div>
    </div>
  );
}
