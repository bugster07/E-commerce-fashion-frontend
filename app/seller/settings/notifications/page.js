
"use client";

import { useState } from "react";
import {
  Bell,
  ShoppingBag,
  CreditCard,
  Package,
  Users,
  Tag,
  Mail,
  Smartphone,
  Save,
  ShieldCheck,
} from "lucide-react";

const initialSettings = [
  {
    id: "newOrders",
    title: "New Orders",
    description: "Get notified whenever a customer places a new order.",
    icon: ShoppingBag,
    enabled: true,
  },
  {
    id: "orderUpdates",
    title: "Order Status Updates",
    description: "Receive updates when an order is shipped or delivered.",
    icon: Package,
    enabled: true,
  },
  {
    id: "payments",
    title: "Payment Notifications",
    description: "Get alerts for successful, failed and pending payments.",
    icon: CreditCard,
    enabled: true,
  },
  {
    id: "inventory",
    title: "Low Stock Alerts",
    description: "Get notified when product inventory becomes low.",
    icon: Package,
    enabled: true,
  },
  {
    id: "customers",
    title: "Customer Activity",
    description: "Receive updates about customer registrations and activity.",
    icon: Users,
    enabled: false,
  },
  {
    id: "reviews",
    title: "New Reviews",
    description: "Get notified when customers submit product reviews.",
    icon: Bell,
    enabled: true,
  },
  {
    id: "promotions",
    title: "Offers and Promotions",
    description: "Receive promotional updates and campaign notifications.",
    icon: Tag,
    enabled: false,
  },
];

const initialChannels = {
  email: true,
  browser: true,
  sms: false,
};

function Toggle({ enabled, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={enabled}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        enabled ? "bg-red-500" : "bg-gray-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
          enabled ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

export default function SellerNotificationsPage() {
  const [settings, setSettings] = useState(initialSettings);
  const [channels, setChannels] = useState(initialChannels);
  const [message, setMessage] = useState("");

  const toggleSetting = (id) => {
    setSettings((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, enabled: !item.enabled }
          : item
      )
    );
    setMessage("");
  };

  const toggleChannel = (key) => {
    setChannels((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setMessage("");
  };

  const handleSave = () => {
    setMessage(
      "Your selections are updated in this session, but permanent saving is not available because the notification preferences API is not yet provided."
    );
  };

  const channelOptions = [
    {
      key: "email",
      title: "Email Notifications",
      description: "Receive alerts in your registered email.",
      icon: Mail,
    },
    {
      key: "browser",
      title: "Browser Notifications",
      description: "Receive notifications in your browser.",
      icon: Bell,
    },
    {
      key: "sms",
      title: "SMS Notifications",
      description: "Receive important alerts on your phone.",
      icon: Smartphone,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Notification Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage how and when you receive store notifications.
        </p>
      </div>

      {/* API Notice */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Notification preferences API is not available yet.
        Your selections are temporary and will reset when you leave this page.
      </div>

      {/* Message */}
      {message && (
        <div
          role="status"
          className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700"
        >
          {message}
        </div>
      )}

      {/* Notification Channels */}
      <section className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-gray-100 p-5">
          <Bell size={19} className="text-red-500" />
          <div>
            <h2 className="font-semibold text-gray-900">
              Notification Channels
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Select how you want to receive notifications.
            </p>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {channelOptions.map((channel) => {
            const Icon = channel.icon;

            return (
              <div
                key={channel.key}
                className="flex items-center justify-between gap-4 p-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="shrink-0 rounded-lg bg-gray-50 p-2.5 text-gray-600">
                    <Icon size={19} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">
                      {channel.title}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {channel.description}
                    </p>
                  </div>
                </div>

                <Toggle
                  label={channel.title}
                  enabled={channels[channel.key]}
                  onChange={() => toggleChannel(channel.key)}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Notification Types */}
      <section className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-gray-900">
            Notification Preferences
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Choose the updates that matter to your business.
          </p>
        </div>

        <div className="divide-y divide-gray-100">
          {settings.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 p-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="shrink-0 rounded-lg bg-red-50 p-2.5 text-red-500">
                    <Icon size={19} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {item.description}
                    </p>
                  </div>
                </div>

                <Toggle
                  label={item.title}
                  enabled={item.enabled}
                  onChange={() => toggleSetting(item.id)}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Security Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-5">
        <ShieldCheck
          size={21}
          className="mt-0.5 shrink-0 text-green-600"
        />
        <div>
          <h3 className="text-sm font-semibold text-gray-900">
            Important Account Alerts
          </h3>
          <p className="mt-1 text-sm leading-6 text-gray-500">
            Critical security and account-related alerts may be delivered
            separately from your regular notification preferences.
          </p>
        </div>
      </div>

      {/* Save */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
        >
          <Save size={16} />
          Save Preferences
        </button>
      </div>
    </div>
  );
}
