
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Settings,
  Store,
  IndianRupee,
  Bell,
  ShieldCheck,
  User,
  Save,
  Lock,
  Globe,
  AlertTriangle,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Info,
  Camera,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const API = {
  storeProfile: "/store/profile/",
  storeConfig: "/store/config/",
  adminProfile: "/accounts/profile/",
};

const tabs = [
  { id: "general", label: "General", icon: Store },
  { id: "commission", label: "Commission", icon: IndianRupee },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "profile", label: "Admin Profile", icon: User },
];

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400";

function SectionHeading({ title, description }) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <p className="mt-1 text-sm text-gray-500">{description}</p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
  required = false,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <input
        type={type}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={inputClass}
      />
    </div>
  );
}

function Toggle({ checked, disabled = false, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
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

function Notice({ children, type = "info" }) {
  const styles = {
    info: "border-blue-100 bg-blue-50 text-blue-800",
    warning: "border-orange-100 bg-orange-50 text-orange-800",
    success: "border-green-100 bg-green-50 text-green-800",
    error: "border-red-100 bg-red-50 text-red-800",
  };

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${styles[type]}`}>
      {type === "error" ? (
        <AlertCircle size={19} className="mt-0.5 shrink-0" />
      ) : type === "success" ? (
        <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
      ) : type === "warning" ? (
        <AlertTriangle size={19} className="mt-0.5 shrink-0" />
      ) : (
        <Info size={19} className="mt-0.5 shrink-0" />
      )}

      <div>{children}</div>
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

function getProfileName(profile) {
  return [profile?.first_name, profile?.last_name]
    .filter(Boolean)
    .join(" ");
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");

  const [general, setGeneral] = useState({
    storeName: "",
    email: "",
    phone: "",
    currency: "INR",
    timezone: "Asia/Kolkata",
    maintenance: false,
  });

  const [commission] = useState({
    defaultRate: "10",
    minimumPayout: "500",
    payoutCycle: "Weekly",
    autoApprove: false,
  });

  const [notifications] = useState({
    newVendor: true,
    newOrder: true,
    payoutRequest: true,
    lowStock: false,
    customerMessage: true,
    weeklyReport: false,
  });

  const [security] = useState({
    twoFactor: true,
    loginAlert: true,
    sessionTimeout: "30",
  });

  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [originalProfile, setOriginalProfile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [tabError, setTabError] = useState("");
  const [success, setSuccess] = useState("");

  const [loaded, setLoaded] = useState({
    general: false,
    profile: false,
  });

  const activeTabData = tabs.find((tab) => tab.id === activeTab);

  const loadGeneralSettings = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const [storeProfile, storeConfig] = await Promise.all([
        apiRequest(API.storeProfile),
        apiRequest(API.storeConfig),
      ]);

      setGeneral({
        storeName: storeProfile?.name || "",
        email: storeProfile?.contact_email || "",
        phone: storeProfile?.contact_phone || "",
        currency: storeConfig?.currency || "INR",
        timezone: storeConfig?.timezone || "Asia/Kolkata",
        maintenance: Boolean(storeConfig?.is_maintenance_mode),
      });

      setLoaded((previous) => ({
        ...previous,
        general: true,
      }));
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAdminProfile = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const data = await apiRequest(API.adminProfile);

      const nextProfile = {
        firstName: data?.first_name || "",
        lastName: data?.last_name || "",
        email: data?.email || "",
        phone: data?.phone || "",
      };

      setProfile(nextProfile);
      setOriginalProfile(nextProfile);

      setLoaded((previous) => ({
        ...previous,
        profile: true,
      }));
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "general" && !loaded.general) {
      loadGeneralSettings();
    }

    if (activeTab === "profile" && !loaded.profile) {
      loadAdminProfile();
    }
  }, [
    activeTab,
    loaded.general,
    loaded.profile,
    loadGeneralSettings,
    loadAdminProfile,
  ]);

  const updateGeneral = (key, value) => {
    setGeneral((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSuccess("");
  };

  const updateProfile = (key, value) => {
    setProfile((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSuccess("");
  };

  const handleGeneralSave = async () => {
    try {
      setSaving(true);
      setTabError("");
      setSuccess("");

      await Promise.all([
        apiRequest(API.storeProfile, {
          method: "PATCH",
          body: {
            name: general.storeName,
            contact_email: general.email,
            contact_phone: general.phone,
          },
        }),

        apiRequest(API.storeConfig, {
          method: "PATCH",
          body: {
            currency: general.currency,
            timezone: general.timezone,
            is_maintenance_mode: general.maintenance,
          },
        }),
      ]);

      setSuccess("Marketplace settings updated successfully.");
      setLoaded((previous) => ({
        ...previous,
        general: false,
      }));

      await loadGeneralSettings();
    } catch (error) {
      setTabError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleProfileSave = async () => {
    try {
      setSaving(true);
      setTabError("");
      setSuccess("");

      const response = await apiRequest(API.adminProfile, {
        method: "PATCH",
        body: {
          first_name: profile.firstName,
          last_name: profile.lastName,
          phone: profile.phone,
        },
      });

      const updated = {
        firstName: response?.first_name ?? profile.firstName,
        lastName: response?.last_name ?? profile.lastName,
        email: response?.email ?? profile.email,
        phone: response?.phone ?? profile.phone,
      };

      setProfile(updated);
      setOriginalProfile(updated);

      setSuccess("Admin profile updated successfully.");
    } catch (error) {
      setTabError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleSave = () => {
    if (activeTab === "general") {
      handleGeneralSave();
      return;
    }

    if (activeTab === "profile") {
      handleProfileSave();
    }
  };

  const handleRefresh = () => {
    setPageError("");
    setTabError("");
    setSuccess("");

    if (activeTab === "general") {
      setLoaded((previous) => ({
        ...previous,
        general: false,
      }));

      loadGeneralSettings();
    }

    if (activeTab === "profile") {
      setLoaded((previous) => ({
        ...previous,
        profile: false,
      }));

      loadAdminProfile();
    }
  };

  const handleCancelProfile = () => {
    if (originalProfile) {
      setProfile(originalProfile);
    }

    setTabError("");
    setSuccess("");
  };

  const isSupportedTab = ["general", "profile"].includes(activeTab);
  const isDataLoaded =
    activeTab === "general"
      ? loaded.general
      : activeTab === "profile"
        ? loaded.profile
        : true;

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
                    setPageError("");
                    setTabError("");
                    setSuccess("");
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

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center gap-3 py-10 text-sm text-gray-500">
              <RefreshCw size={18} className="animate-spin" />
              Loading settings...
            </div>
          )}

          {/* Page error */}
          {!loading && pageError && (
            <div className="space-y-4">
              <Notice type="error">{pageError}</Notice>

              <button
                onClick={handleRefresh}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !pageError && (
            <>
              {/* General */}
              {activeTab === "general" && (
                <div className="space-y-6">
                  <SectionHeading
                    title="Marketplace Information"
                    description="Update your marketplace details and regional configuration."
                  />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Marketplace Name"
                      value={general.storeName}
                      onChange={(e) =>
                        updateGeneral("storeName", e.target.value)
                      }
                      required
                    />

                    <Field
                      label="Support Email"
                      value={general.email}
                      onChange={(e) =>
                        updateGeneral("email", e.target.value)
                      }
                      type="email"
                    />

                    <Field
                      label="Contact Number"
                      value={general.phone}
                      onChange={(e) =>
                        updateGeneral("phone", e.target.value)
                      }
                    />

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Currency
                      </label>

                      <select
                        value={general.currency}
                        onChange={(e) =>
                          updateGeneral("currency", e.target.value)
                        }
                        className={inputClass}
                      >
                        <option value="INR">INR - Indian Rupee</option>
                        <option value="USD">USD - US Dollar</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="GBP">GBP - British Pound</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Timezone
                      </label>

                      <select
                        value={general.timezone}
                        onChange={(e) =>
                          updateGeneral("timezone", e.target.value)
                        }
                        className={inputClass}
                      >
                        <option value="Asia/Kolkata">
                          India (Asia/Kolkata)
                        </option>
                        <option value="UTC">UTC</option>
                        <option value="America/New_York">New York</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-red-100 bg-red-50/50 p-4">
                    <div className="flex gap-3">
                      <AlertTriangle
                        className="mt-0.5 text-red-600"
                        size={20}
                      />

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          Maintenance Mode
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Temporarily disable marketplace access for customers.
                        </p>
                      </div>
                    </div>

                    <Toggle
                      checked={general.maintenance}
                      onChange={(value) =>
                        updateGeneral("maintenance", value)
                      }
                    />
                  </div>

                  <Notice type="warning">
                    Maintenance mode is a platform-wide operational setting.
                    Confirm with your team before enabling it.
                  </Notice>
                </div>
              )}

              {/* Commission */}
              {activeTab === "commission" && (
                <div className="space-y-6">
                  <SectionHeading
                    title="Commission Configuration"
                    description="Marketplace commission and vendor payout preferences."
                  />

                  <Notice type="warning">
                    <p className="font-semibold">
                      Commission settings API is not available in the current API contract.
                    </p>

                    <p className="mt-1">
                      Default commission rate, minimum payout, payout cycle and
                      auto-approval cannot currently be loaded or saved from
                      the backend. No changes will be submitted.
                    </p>
                  </Notice>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Default Commission Rate (%)"
                      value={commission.defaultRate}
                      disabled
                    />

                    <Field
                      label="Minimum Payout Amount (₹)"
                      value={commission.minimumPayout}
                      disabled
                    />

                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Payout Cycle
                      </label>

                      <select
                        disabled
                        value={commission.payoutCycle}
                        className={inputClass}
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

                    <Toggle checked={commission.autoApprove} disabled />
                  </div>
                </div>
              )}

              {/* Notifications */}
              {activeTab === "notifications" && (
                <div className="space-y-6">
                  <SectionHeading
                    title="Notification Preferences"
                    description="Choose which marketplace events should trigger notifications."
                  />

                  <Notice type="warning">
                    Notification preferences read/update endpoints are not
                    documented in the current backend API contract. These
                    controls are shown for reference only and are disabled.
                  </Notice>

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

                        <p className="mt-1 text-xs text-gray-500">
                          {description}
                        </p>
                      </div>

                      <Toggle
                        checked={notifications[key]}
                        disabled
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

                  <Notice type="warning">
                    Two-factor preference, login alert preference and
                    session-timeout configuration APIs are not documented.
                    These settings cannot be changed from this page yet.
                  </Notice>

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

                    <Toggle checked={security.twoFactor} disabled />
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

                    <Toggle checked={security.loginAlert} disabled />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Session Timeout
                    </label>

                    <select
                      disabled
                      value={security.sessionTimeout}
                      className={inputClass}
                    >
                      <option value="15">15 Minutes</option>
                      <option value="30">30 Minutes</option>
                      <option value="60">1 Hour</option>
                      <option value="120">2 Hours</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Admin Profile */}
              {activeTab === "profile" && (
                <div className="space-y-6">
                  <SectionHeading
                    title="Admin Profile"
                    description="Manage your authenticated administrator account information."
                  />

                  <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-red-600">
                      {(profile.firstName?.[0] || "A").toUpperCase()}
                      {(profile.lastName?.[0] || "D").toUpperCase()}
                    </div>

                    <div>
                      <p className="font-semibold text-gray-900">
                        {getProfileName(profile) || "Administrator"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Profile image upload is not available in the current API contract.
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
                      label="First Name"
                      value={profile.firstName}
                      onChange={(e) =>
                        updateProfile("firstName", e.target.value)
                      }
                      required
                    />

                    <Field
                      label="Last Name"
                      value={profile.lastName}
                      onChange={(e) =>
                        updateProfile("lastName", e.target.value)
                      }
                    />

                    <Field
                      label="Email Address"
                      value={profile.email}
                      type="email"
                      disabled
                    />

                    <Field
                      label="Phone Number"
                      value={profile.phone}
                      onChange={(e) =>
                        updateProfile("phone", e.target.value)
                      }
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
                      Password changes are managed through the authentication
                      workflow, not this profile endpoint.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Tab errors and success */}
          {tabError && (
            <div className="mt-5">
              <Notice type="error">{tabError}</Notice>
            </div>
          )}

          {success && (
            <div className="mt-5">
              <Notice type="success">{success}</Notice>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-6">
            <p className="text-xs text-gray-400">
              {isSupportedTab
                ? "Changes are saved to the backend."
                : "This section is waiting for its backend API."}
            </p>

            <div className="flex flex-wrap gap-2">
              {isSupportedTab && (
                <button
                  onClick={handleRefresh}
                  disabled={loading || saving}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              )}

              {activeTab === "profile" && (
                <button
                  onClick={handleCancelProfile}
                  disabled={saving}
                  className="rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Reset
                </button>
              )}

              {isSupportedTab && (
                <button
                  onClick={handleSave}
                  disabled={saving || loading || !isDataLoaded}
                  className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving ? "Saving..." : "Save Changes"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-800">
          API Integration Status
        </p>

        <p className="mt-1 text-xs leading-5 text-blue-700">
          General marketplace information and administrator profile use
          live backend APIs. Commission, notification preferences and
          security preferences remain unavailable until their respective
          backend APIs are documented and implemented.
        </p>
      </div>
    </div>
  );
}
