"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Store,
  Globe,
  Settings,
  Save,
  RotateCcw,
  Image as ImageIcon,
  Layers,
  Loader2,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

const defaultSettings = {
  logo: "",
  currency: "INR",
  theme: {},
  enabled_modules: [],
};

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="font-bold text-gray-900">{title}</h2>
          <p className="mt-1 text-xs text-gray-500">{description}</p>
        </div>
      </div>

      {children}
    </section>
  );
}

function Field({ label, description, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>

      {children}

      {description && (
        <p className="mt-1.5 text-xs text-gray-500">{description}</p>
      )}
    </div>
  );
}

export default function TenantSettingsPage() {
  const params = useParams();
  const tenantId = params?.id;

  const [settings, setSettings] = useState(defaultSettings);
  const [themeText, setThemeText] = useState("{}");
  const [modulesText, setModulesText] = useState("[]");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const settingsPath = `/tenants/${tenantId}/settings/`;

  const getErrorMessage = (err) =>
    err?.response?.data?.detail ||
    err?.message ||
    "Something went wrong. Please try again.";

  const fetchSettings = useCallback(async () => {
    if (!tenantId) return;

    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(settingsPath);

      const data = {
        logo: response?.logo || "",
        currency: response?.currency || "INR",
        theme: response?.theme ?? {},
        enabled_modules: response?.enabled_modules ?? [],
      };

      setSettings(data);
      setThemeText(JSON.stringify(data.theme, null, 2));
      setModulesText(JSON.stringify(data.enabled_modules, null, 2));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [tenantId, settingsPath]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const update = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const resetSettings = () => {
    fetchSettings();
    setSuccess("");
  };

  const saveSettings = async (e) => {
    e.preventDefault();

    let parsedTheme;
    let parsedModules;

    try {
      parsedTheme = JSON.parse(themeText);
      parsedModules = JSON.parse(modulesText);

      if (
        parsedTheme === null ||
        typeof parsedTheme !== "object" ||
        Array.isArray(parsedTheme)
      ) {
        throw new Error("Theme must be a valid JSON object.");
      }

      if (!Array.isArray(parsedModules)) {
        throw new Error("Enabled modules must be a JSON array.");
      }
    } catch (err) {
      setError(err.message || "Please enter valid JSON.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        logo: settings.logo || null,
        currency: settings.currency,
        theme: parsedTheme,
        enabled_modules: parsedModules,
      };

      const response = await apiRequest(settingsPath, {
        method: "PATCH",
        body: payload,
      });

      const updated = {
        logo: response?.logo || "",
        currency: response?.currency || "INR",
        theme: response?.theme ?? parsedTheme,
        enabled_modules: response?.enabled_modules ?? parsedModules,
      };

      setSettings(updated);
      setThemeText(JSON.stringify(updated.theme, null, 2));
      setModulesText(
        JSON.stringify(updated.enabled_modules, null, 2)
      );

      setSuccess("Tenant settings saved successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div>
        <Link
          href={`/admin/tenants/${tenantId}`}
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} />
          Back to Tenant
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Tenant Settings
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Configure tenant-specific store preferences.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={resetSettings}
              disabled={loading || saving}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Reset
            </button>

            <button
              type="submit"
              form="tenant-settings-form"
              disabled={loading || saving}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center">
          <Loader2 className="mx-auto animate-spin text-red-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading tenant settings...
          </p>
        </div>
      ) : (
        <form
          id="tenant-settings-form"
          onSubmit={saveSettings}
          className="space-y-6"
        >
          {/* Store Preferences */}
          <Section
            icon={Store}
            title="Store Preferences"
            description="Configure the store's logo and regional currency."
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field
                label="Store Logo URL"
                description="Enter a valid image URL or leave it empty."
              >
                <div className="relative">
                  <ImageIcon
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="url"
                    placeholder="https://example.com/logo.png"
                    value={settings.logo}
                    onChange={(e) => update("logo", e.target.value)}
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </Field>

              <Field
                label="Currency"
                description="Three-letter currency code."
              >
                <select
                  value={settings.currency}
                  onChange={(e) => update("currency", e.target.value)}
                  className={inputClass}
                >
                  <option value="INR">INR - Indian Rupee (₹)</option>
                  <option value="USD">USD - US Dollar ($)</option>
                  <option value="EUR">EUR - Euro (€)</option>
                  <option value="GBP">GBP - British Pound (£)</option>
                </select>
              </Field>
            </div>

            {settings.logo && (
              <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50 p-4">
                <p className="mb-3 text-xs font-semibold text-gray-600">
                  Logo Preview
                </p>

                <img
                  src={settings.logo}
                  alt="Store logo preview"
                  className="h-16 max-w-48 rounded-lg border border-gray-200 bg-white object-contain p-2"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}
          </Section>

          {/* Theme Configuration */}
          <Section
            icon={Settings}
            title="Theme Configuration"
            description="Configure the store's theme settings using JSON."
          >
            <Field
              label="Theme JSON"
              description="Keep this as a valid JSON object. Existing theme keys are preserved when loaded."
            >
              <textarea
                rows={9}
                spellCheck={false}
                value={themeText}
                onChange={(e) => setThemeText(e.target.value)}
                placeholder={`{
  "primary_color": "#2563eb",
  "secondary_color": "#ffffff"
}`}
                className={`${inputClass} font-mono text-xs`}
              />
            </Field>
          </Section>

          {/* Enabled Modules */}
          <Section
            icon={Layers}
            title="Enabled Modules"
            description="Manage the modules configured for this tenant."
          >
            <Field
              label="Modules JSON"
              description="Enter a valid JSON array of module names. Existing module values are loaded from the API."
            >
              <textarea
                rows={7}
                spellCheck={false}
                value={modulesText}
                onChange={(e) => setModulesText(e.target.value)}
                placeholder={`[
  "catalog",
  "promotions",
  "reviews"
]`}
                className={`${inputClass} font-mono text-xs`}
              />
            </Field>
          </Section>

          {/* Backend limitation */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-800">
              Configuration scope
            </p>

            <p className="mt-1 text-xs leading-5 text-amber-700">
              This page saves only the fields supported by the Tenant Settings
              API. Checkout preferences, notification settings, language,
              date format, two-factor authentication and store activation
              are not part of this endpoint.
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving ? "Saving..." : "Save Tenant Settings"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}