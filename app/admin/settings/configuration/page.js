
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Store,
  Globe,
  Bell,
  ShieldCheck,
  Save,
  RotateCcw,
  Lock,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Info,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const API = {
  storeProfile: "/store/profile/",
  storeConfig: "/store/config/",
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400";

function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}) {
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
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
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

function Notice({ type = "info", children }) {
  const styles = {
    info: "border-blue-100 bg-blue-50 text-blue-800",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    success: "border-green-100 bg-green-50 text-green-800",
    error: "border-red-100 bg-red-50 text-red-800",
  };

  const Icon =
    type === "error"
      ? AlertCircle
      : type === "success"
        ? CheckCircle2
        : Info;

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 ${styles[type]}`}>
      <Icon size={19} className="mt-0.5 shrink-0" />
      <div className="text-sm">{children}</div>
    </div>
  );
}

function getErrorMessage(error) {
  const data = error?.data;

  if (data?.detail) return data.detail;
  if (data?.message) return data.message;

  if (data && typeof data === "object") {
    const firstError = Object.values(data).flat().find(Boolean);

    if (firstError) {
      return typeof firstError === "string"
        ? firstError
        : "Please check the submitted information.";
    }
  }

  return error?.message || "Something went wrong. Please try again.";
}

const initialSettings = {
  platformName: "",
  supportEmail: "",
  supportPhone: "",
  websiteUrl: "",
  timezone: "Asia/Kolkata",
  currency: "INR",
  currencySymbol: "₹",
  dateFormat: "DD/MM/YYYY",
  language: "English",
  maintenanceMode: false,
};

const getCurrencySymbol = (currency) => {
  const symbols = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
  };

  return symbols[currency] || currency;
};

export default function ConfigurationPage() {
  const [settings, setSettings] = useState(initialSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSuccess("");
  };

  const loadConfiguration = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const [profile, config] = await Promise.all([
        apiRequest(API.storeProfile),
        apiRequest(API.storeConfig),
      ]);

      setSettings({
        platformName: profile?.name || "",
        supportEmail: profile?.contact_email || "",
        supportPhone: profile?.contact_phone || "",
        websiteUrl: profile?.website_url || "",
        timezone: config?.timezone || "Asia/Kolkata",
        currency: config?.currency || "INR",
        currencySymbol: getCurrencySymbol(config?.currency || "INR"),
        dateFormat: "DD/MM/YYYY",
        language: "English",
        maintenanceMode: Boolean(config?.is_maintenance_mode),
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfiguration();
  }, [loadConfiguration]);

  const handleSave = async (event) => {
    event.preventDefault();

    if (!settings.platformName.trim()) {
      setError("Platform name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      // Update public marketplace profile.
      await apiRequest(API.storeProfile, {
        method: "PATCH",
        body: {
          name: settings.platformName.trim(),
          contact_email: settings.supportEmail.trim(),
          contact_phone: settings.supportPhone.trim(),
          website_url: settings.websiteUrl.trim(),
        },
      });

      // Update operational store configuration.
      await apiRequest(API.storeConfig, {
        method: "PATCH",
        body: {
          currency: settings.currency,
          timezone: settings.timezone,
          is_maintenance_mode: settings.maintenanceMode,
        },
      });

      setSuccess("Platform configuration saved successfully.");

      await loadConfiguration();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    loadConfiguration();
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
            disabled={loading || saving}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="submit"
            form="configuration-form"
            disabled={loading || saving}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-gray-100 bg-white p-8 text-sm text-gray-500">
          <RefreshCw size={18} className="animate-spin" />
          Loading platform configuration...
        </div>
      )}

      {/* Error */}
      {error && (
        <Notice type="error">
          <div className="flex items-center justify-between gap-3">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0"
            >
              ×
            </button>
          </div>
        </Notice>
      )}

      {/* Success */}
      {success && (
        <Notice type="success">{success}</Notice>
      )}

      {!loading && (
        <form
          id="configuration-form"
          onSubmit={handleSave}
          className="space-y-6"
        >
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
                  onChange={(e) =>
                    update("platformName", e.target.value)
                  }
                  required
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
                  onChange={(e) =>
                    update("websiteUrl", e.target.value)
                  }
                  placeholder="https://example.com"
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
                  onChange={(e) =>
                    update("supportEmail", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Support Phone
                </label>

                <input
                  value={settings.supportPhone}
                  onChange={(e) =>
                    update("supportPhone", e.target.value)
                  }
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
                  onChange={(e) =>
                    update("timezone", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="Asia/Kolkata">
                    India Standard Time (IST)
                  </option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">
                    Eastern Time
                  </option>
                  <option value="Europe/London">
                    London Time
                  </option>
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
                      getCurrencySymbol(e.target.value)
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
                  disabled
                  className={inputClass}
                />

                <p className="mt-1 text-xs text-gray-400">
                  Automatically determined by selected currency.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Date Format
                </label>

                <select
                  value={settings.dateFormat}
                  disabled
                  className={inputClass}
                >
                  <option>DD/MM/YYYY</option>
                  <option>MM/DD/YYYY</option>
                  <option>YYYY-MM-DD</option>
                </select>

                <p className="mt-1 text-xs text-gray-400">
                  Date format configuration API is not available.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Default Language
                </label>

                <select
                  value={settings.language}
                  disabled
                  className={inputClass}
                >
                  <option>English</option>
                  <option>Hindi</option>
                </select>

                <p className="mt-1 text-xs text-gray-400">
                  Language configuration API is not available.
                </p>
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

            <Notice type="warning">
              Notification preference APIs are not documented in the current
              backend contract. These settings are currently unavailable.
            </Notice>

            <div className="mt-3 divide-y divide-gray-100">
              <Toggle
                label="Email Notifications"
                description="Enable platform email notifications."
                checked={true}
                disabled
              />

              <Toggle
                label="Order Notifications"
                description="Receive alerts for new and updated orders."
                checked={true}
                disabled
              />

              <Toggle
                label="Inventory Notifications"
                description="Receive low-stock and out-of-stock alerts."
                checked={true}
                disabled
              />

              <Toggle
                label="Security Notifications"
                description="Receive alerts for security-related events."
                checked={true}
                disabled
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

            <Notice type="warning">
              Two-factor preference and session-timeout configuration APIs
              are not documented. These controls are disabled until the
              backend supports them.
            </Notice>

            <div className="mt-3 divide-y divide-gray-100">
              <Toggle
                label="Two-Factor Authentication"
                description="Require an additional verification step for supported accounts."
                checked={true}
                disabled
              />
            </div>

            <div className="mt-4 max-w-sm">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Session Timeout (minutes)
              </label>

              <select
                disabled
                value="30"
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
              description="This setting updates the live marketplace configuration."
              checked={settings.maintenanceMode}
              onChange={(value) =>
                update("maintenanceMode", value)
              }
            />

            {settings.maintenanceMode && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                Maintenance mode will be enabled on the live platform after
                saving this configuration.
              </div>
            )}
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving ? "Saving..." : "Save Configuration"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
