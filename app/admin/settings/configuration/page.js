
"use client";

import { useState } from "react";
import {
  Settings,
  Store,
  Globe,
  IndianRupee,
  Bell,
  ShieldCheck,
  Save,
  RotateCcw,
  Mail,
  Package,
  ShoppingCart,
  Lock,
} from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-red-600" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
        <Icon size={20} />
      </div>
      <div>
        <h2 className="font-bold text-gray-900">{title}</h2>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>
    </div>
  );
}

export default function ConfigurationPage() {
  const initialSettings = {
    platformName: "Styla",
    supportEmail: "support@styla.com",
    supportPhone: "+91 9876543210",
    websiteUrl: "https://styla.com",
    timezone: "Asia/Kolkata",
    currency: "INR",
    currencySymbol: "₹",
    dateFormat: "DD/MM/YYYY",
    language: "English",
    maintenanceMode: false,
    emailNotifications: true,
    orderNotifications: true,
    inventoryNotifications: true,
    securityNotifications: true,
    twoFactor: true,
    sessionTimeout: "30",
  };

  const [settings, setSettings] = useState(initialSettings);

  const update = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    alert("Configuration saved in preview mode.");
  };

  const handleReset = () => {
    setSettings(initialSettings);
    alert("Settings restored to sample values.");
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Platform Configuration
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Configure global platform preferences and system behavior.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>
          <button
            type="submit"
            form="configuration-form"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>
      </div>

      {/* Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">Preview Mode</p>
        <p className="mt-1 text-xs text-amber-700">
          These settings currently update only the frontend state. They are
          not persisted or applied to the live platform.
        </p>
      </div>

      <form id="configuration-form" onSubmit={handleSave} className="space-y-6">
        {/* General */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            icon={Store}
            title="General Settings"
            description="Basic platform identity and support information."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Platform Name
              </label>
              <input
                value={settings.platformName}
                onChange={(e) => update("platformName", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Website URL
              </label>
              <input
                type="url"
                value={settings.websiteUrl}
                onChange={(e) => update("websiteUrl", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Support Email
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => update("supportEmail", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Support Phone
              </label>
              <input
                value={settings.supportPhone}
                onChange={(e) => update("supportPhone", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Regional */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            icon={Globe}
            title="Regional Preferences"
            description="Set currency, timezone, language and date format."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Timezone
              </label>
              <select
                value={settings.timezone}
                onChange={(e) => update("timezone", e.target.value)}
                className={inputClass}
              >
                <option value="Asia/Kolkata">India Standard Time (IST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="Europe/London">London Time</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Currency
              </label>
              <select
                value={settings.currency}
                onChange={(e) => {
                  update("currency", e.target.value);
                  update(
                    "currencySymbol",
                    e.target.value === "INR"
                      ? "₹"
                      : e.target.value === "USD"
                      ? "$"
                      : e.target.value === "EUR"
                      ? "€"
                      : "£"
                  );
                }}
                className={inputClass}
              >
                <option value="INR">INR - Indian Rupee</option>
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Currency Symbol
              </label>
              <input
                value={settings.currencySymbol}
                onChange={(e) => update("currencySymbol", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Date Format
              </label>
              <select
                value={settings.dateFormat}
                onChange={(e) => update("dateFormat", e.target.value)}
                className={inputClass}
              >
                <option>DD/MM/YYYY</option>
                <option>MM/DD/YYYY</option>
                <option>YYYY-MM-DD</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Default Language
              </label>
              <select
                value={settings.language}
                onChange={(e) => update("language", e.target.value)}
                className={inputClass}
              >
                <option>English</option>
                <option>Hindi</option>
              </select>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            icon={Bell}
            title="Notification Settings"
            description="Choose which platform events should generate notifications."
          />

          <div className="divide-y divide-gray-100">
            <Toggle
              label="Email Notifications"
              description="Enable platform email notifications."
              checked={settings.emailNotifications}
              onChange={(v) => update("emailNotifications", v)}
            />
            <Toggle
              label="Order Notifications"
              description="Receive alerts for new and updated orders."
              checked={settings.orderNotifications}
              onChange={(v) => update("orderNotifications", v)}
            />
            <Toggle
              label="Inventory Notifications"
              description="Receive low-stock and out-of-stock alerts."
              checked={settings.inventoryNotifications}
              onChange={(v) => update("inventoryNotifications", v)}
            />
            <Toggle
              label="Security Notifications"
              description="Receive alerts for security-related events."
              checked={settings.securityNotifications}
              onChange={(v) => update("securityNotifications", v)}
            />
          </div>
        </section>

        {/* Security */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            icon={ShieldCheck}
            title="Security Settings"
            description="Configure platform security preferences."
          />

          <div className="divide-y divide-gray-100">
            <Toggle
              label="Two-Factor Authentication"
              description="Require an additional verification step for supported accounts."
              checked={settings.twoFactor}
              onChange={(v) => update("twoFactor", v)}
            />
          </div>

          <div className="mt-4 max-w-sm">
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Session Timeout (minutes)
            </label>
            <select
              value={settings.sessionTimeout}
              onChange={(e) => update("sessionTimeout", e.target.value)}
              className={inputClass}
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">60 minutes</option>
              <option value="120">120 minutes</option>
            </select>
          </div>
        </section>

        {/* Maintenance */}
        <section className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            icon={Lock}
            title="Maintenance Mode"
            description="Control the platform maintenance state."
          />

          <Toggle
            label="Enable Maintenance Mode"
            description="Preview toggle only. It does not affect the live storefront."
            checked={settings.maintenanceMode}
            onChange={(v) => update("maintenanceMode", v)}
          />

          {settings.maintenanceMode && (
            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              Maintenance mode is enabled in this preview. No live platform
              changes have been made.
            </div>
          )}
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Save size={17} />
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
