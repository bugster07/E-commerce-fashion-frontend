
"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft, Settings, Store, Globe, Bell, ShoppingCart,
  ShieldCheck, Save, RotateCcw, Lock,
} from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

const initialSettings = {
  storeName: "Urban Fashion Store",
  storeEmail: "aarav@urbanfashion.com",
  currency: "INR",
  timezone: "Asia/Kolkata",
  language: "English",
  dateFormat: "DD/MM/YYYY",
  taxEnabled: true,
  guestCheckout: true,
  requirePhone: true,
  orderConfirmation: true,
  shippingNotifications: true,
  paymentNotifications: true,
  emailNotifications: true,
  smsNotifications: false,
  storeActive: true,
  maintenanceMode: false,
  twoFactor: true,
};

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

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function TenantSettingsPage() {
  const params = useParams();
  const tenantId = params?.id;

  const [settings, setSettings] = useState(initialSettings);

  const update = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const saveSettings = (e) => {
    e.preventDefault();
    alert("Tenant settings saved in preview mode.");
  };

  const resetSettings = () => {
    setSettings(initialSettings);
    alert("Settings restored to sample values.");
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div>
        <Link
          href={`/admin/tenants/${tenantId}`}
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} /> Back to Tenant
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Tenant Settings
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Configure store preferences and tenant-specific settings.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={resetSettings}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <RotateCcw size={16} /> Reset
            </button>

            <button
              type="submit"
              form="tenant-settings-form"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <Save size={16} /> Save Settings
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">Preview Mode</p>
        <p className="mt-1 text-xs text-amber-700">
          These settings update only the frontend state. They are not saved to
          the tenant's actual configuration.
        </p>
      </div>

      <form
        id="tenant-settings-form"
        onSubmit={saveSettings}
        className="space-y-6"
      >
        {/* Store Preferences */}
        <Section
          icon={Store}
          title="Store Preferences"
          description="Basic store identity and contact preferences."
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Store Name">
              <input
                required
                value={settings.storeName}
                onChange={(e) => update("storeName", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Store Email">
              <input
                required
                type="email"
                value={settings.storeEmail}
                onChange={(e) => update("storeEmail", e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="mt-4 divide-y divide-gray-100">
            <Toggle
              label="Store Active"
              description="Allow the store to operate normally."
              checked={settings.storeActive}
              onChange={(v) => update("storeActive", v)}
            />
            <Toggle
              label="Maintenance Mode"
              description="Show a maintenance state in this preview."
              checked={settings.maintenanceMode}
              onChange={(v) => update("maintenanceMode", v)}
            />
          </div>

          {settings.maintenanceMode && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              Maintenance mode is enabled in this preview only. The live
              storefront is not affected.
            </div>
          )}
        </Section>

        {/* Regional Preferences */}
        <Section
          icon={Globe}
          title="Regional Preferences"
          description="Set the store's currency, timezone and language."
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Currency">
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

            <Field label="Timezone">
              <select
                value={settings.timezone}
                onChange={(e) => update("timezone", e.target.value)}
                className={inputClass}
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
                <option value="Europe/London">Europe/London</option>
                <option value="America/New_York">America/New_York</option>
              </select>
            </Field>

            <Field label="Language">
              <select
                value={settings.language}
                onChange={(e) => update("language", e.target.value)}
                className={inputClass}
              >
                <option>English</option>
                <option>Hindi</option>
              </select>
            </Field>

            <Field label="Date Format">
              <select
                value={settings.dateFormat}
                onChange={(e) => update("dateFormat", e.target.value)}
                className={inputClass}
              >
                <option>DD/MM/YYYY</option>
                <option>MM/DD/YYYY</option>
                <option>YYYY-MM-DD</option>
              </select>
            </Field>
          </div>
        </Section>

        {/* Checkout */}
        <Section
          icon={ShoppingCart}
          title="Checkout Settings"
          description="Control the checkout experience for customers."
        >
          <div className="divide-y divide-gray-100">
            <Toggle
              label="Guest Checkout"
              description="Allow customers to place orders without creating an account."
              checked={settings.guestCheckout}
              onChange={(v) => update("guestCheckout", v)}
            />

            <Toggle
              label="Require Phone Number"
              description="Ask customers to provide a phone number during checkout."
              checked={settings.requirePhone}
              onChange={(v) => update("requirePhone", v)}
            />

            <Toggle
              label="Tax Calculation"
              description="Enable tax calculation for store orders."
              checked={settings.taxEnabled}
              onChange={(v) => update("taxEnabled", v)}
            />
          </div>
        </Section>

        {/* Notifications */}
        <Section
          icon={Bell}
          title="Notification Preferences"
          description="Choose which tenant events should trigger notifications."
        >
          <div className="divide-y divide-gray-100">
            <Toggle
              label="Email Notifications"
              description="Enable email notifications for store events."
              checked={settings.emailNotifications}
              onChange={(v) => update("emailNotifications", v)}
            />

            <Toggle
              label="SMS Notifications"
              description="Enable SMS notifications where supported."
              checked={settings.smsNotifications}
              onChange={(v) => update("smsNotifications", v)}
            />

            <Toggle
              label="Order Confirmation"
              description="Send an order confirmation notification."
              checked={settings.orderConfirmation}
              onChange={(v) => update("orderConfirmation", v)}
            />

            <Toggle
              label="Shipping Notifications"
              description="Notify customers about shipping updates."
              checked={settings.shippingNotifications}
              onChange={(v) => update("shippingNotifications", v)}
            />

            <Toggle
              label="Payment Notifications"
              description="Notify customers about payment events."
              checked={settings.paymentNotifications}
              onChange={(v) => update("paymentNotifications", v)}
            />
          </div>
        </Section>

        {/* Security */}
        <Section
          icon={ShieldCheck}
          title="Security & Access"
          description="Tenant-level security preferences."
        >
          <div className="divide-y divide-gray-100">
            <Toggle
              label="Two-Factor Authentication"
              description="Require an additional verification step for supported accounts."
              checked={settings.twoFactor}
              onChange={(v) => update("twoFactor", v)}
            />
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
            <Lock size={18} className="mt-0.5 shrink-0 text-gray-500" />
            <div>
              <p className="text-sm font-semibold text-gray-800">
                Access Control
              </p>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Actual tenant user permissions should be managed through the
                Roles & Permissions module. These preferences do not change
                authentication or authorization.
              </p>
            </div>
          </div>
        </Section>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Save size={17} /> Save Tenant Settings
          </button>
        </div>
      </form>
    </div>
  );
}
