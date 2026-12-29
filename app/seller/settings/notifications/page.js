
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../../../lib/api";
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
  RefreshCw,
} from "lucide-react";

const URL_PATH = "vendor/notification-preferences/";

const iconByGroup = {
  orders: ShoppingBag,
  fulfillment: Package,
  returns: Package,
  inventory: Package,
  financial: CreditCard,
  customers: Users,
  marketing: Tag,
};

const channelIcons = {
  EMAIL: Mail,
  SMS: Smartphone,
  IN_APP: Bell,
  PUSH: Bell,
  WHATSAPP: Smartphone,
};

const keyOf = (category, channel) =>
  `${category}:${channel}`;

function Toggle({ enabled, onChange, label, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={enabled}
      disabled={disabled}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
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
  const [data, setData] = useState(null);
  const [changes, setChanges] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  const showMessage = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  };

  const loadPreferences = useCallback(async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await apiRequest(URL_PATH, {
        method: "GET",
        authenticated: true,
      });

      setData(response);
      setChanges({});
    } catch (error) {
      showMessage(
        error?.message || "Unable to load notification preferences.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  const preferences = data?.preferences || [];

  const getPreference = (category, channel) =>
    preferences.find(
      (item) =>
        item.category === category &&
        item.channel === channel
    );

  const isOn = (preference) => {
    if (!preference) return false;

    const key = keyOf(
      preference.category,
      preference.channel
    );

    return changes[key] ?? Boolean(preference.enabled);
  };

  const editablePreferences = (channel) =>
    preferences.filter(
      (item) =>
        item.channel === channel &&
        item.editable === true
    );

  const setMany = (list, value) => {
    setChanges((previous) => {
      const next = { ...previous };

      list.forEach((item) => {
        next[keyOf(item.category, item.channel)] = value;
      });

      return next;
    });

    setMessage("");
  };

  const categories = data?.categories || [];

  const settings = useMemo(() => {
    return categories.map((category) => {
      const preference = preferences.find(
        (item) =>
          item.category === category.code &&
          item.channel === "EMAIL"
      );

      const mandatory =
        category.mandatory ||
        preference?.mandatory ||
        preference?.locked;

      return {
        id: category.code,
        title: category.label || category.code,
        description: !category.available
          ? "This notification category is currently unavailable."
          : mandatory
            ? "Mandatory account notification."
            : "Email notification preference.",
        icon: iconByGroup[category.group] || Bell,
        preference,
        mandatory,
        enabled: isOn(preference),
      };
    });
  }, [categories, preferences, changes]);

  const toggleSetting = (item) => {
    if (!item.preference || !item.preference.editable) return;

    if (item.mandatory) return;

    setMany([item.preference], !item.enabled);
  };

  const channelOptions = useMemo(() => {
    const channels = data?.channels;

    if (Array.isArray(channels)) {
      return channels;
    }

    if (channels && typeof channels === "object") {
      return Object.entries(channels).map(([code, value]) => ({
        code,
        ...(typeof value === "object" ? value : {
          available: Boolean(value),
        }),
      }));
    }

    // Fallback: only show channels actually returned in preferences.
    return [...new Set(preferences.map((item) => item.channel))].map(
      (code) => ({
        code,
        available: true,
      })
    );
  }, [data, preferences]);

  const toggleChannel = (channel) => {
    const list = editablePreferences(channel);

    if (!list.length) return;

    const value = !list.some(isOn);

    setMany(list, value);
  };

  const handleSave = async () => {
    const changed = preferences
      .filter(
        (item) =>
          item.editable === true &&
          isOn(item) !== Boolean(item.enabled)
      )
      .map((item) => ({
        category: item.category,
        channel: item.channel,
        enabled: isOn(item),
      }));

    if (!changed.length) {
      showMessage("No changes to save.", "info");
      return;
    }

    if (changed.length > 50) {
      showMessage(
        "Too many changes. Please save fewer preferences at a time.",
        "error"
      );
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const updated = await apiRequest(URL_PATH, {
        method: "PATCH",
        authenticated: true,
        body: {
          preferences: changed,
        },
      });

      setData(updated);
      setChanges({});

      showMessage(
        "Notification preferences saved successfully.",
        "success"
      );
    } catch (error) {
      showMessage(
        error?.message || "Unable to save notification preferences.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = preferences.some(
    (item) =>
      item.editable === true &&
      isOn(item) !== Boolean(item.enabled)
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Notification Settings
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage how and when you receive store notifications.
          </p>
        </div>

        <button
          type="button"
          onClick={loadPreferences}
          disabled={loading || saving}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Delivery availability notice */}
      {data && data.delivery_dispatch_integrated === false && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Your preferences can be saved, but notification delivery
          is not integrated yet.
        </div>
      )}

      {/* Message */}
      {message && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            messageType === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : messageType === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-blue-200 bg-blue-50 text-blue-700"
          }`}
        >
          {message}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-gray-100 bg-white p-12 text-center text-sm text-gray-500 shadow-sm">
          Loading notification preferences...
        </div>
      ) : !data ? (
        <div className="rounded-xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <Bell className="mx-auto mb-3 text-gray-400" size={28} />
          <p className="text-sm text-gray-600">
            Notification preferences could not be loaded.
          </p>
          <button
            type="button"
            onClick={loadPreferences}
            className="mt-4 rounded-lg bg-red-500 px-5 py-2 text-sm font-semibold text-white hover:bg-red-600"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* Notification Channels */}
          <section className="rounded-xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-gray-100 p-5">
              <Bell size={19} className="text-red-500" />
              <div>
                <h2 className="font-semibold text-gray-900">
                  Notification Channels
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Select available channels for your notifications.
                </p>
              </div>
            </div>

            <div className="divide-y divide-gray-100">
              {channelOptions.map((channel) => {
                const code = channel.code || channel.channel;
                const Icon = channelIcons[code] || Bell;

                const available =
                  channel.available !== false &&
                  channel.configured !== false;

                const editable = editablePreferences(code);
                const enabled = editable.some(isOn);

                return (
                  <div
                    key={code}
                    className="flex items-center justify-between gap-4 p-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="shrink-0 rounded-lg bg-gray-50 p-2.5 text-gray-600">
                        <Icon size={19} />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-gray-800">
                          {code.replaceAll("_", " ")}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          {!available
                            ? "Currently unavailable."
                            : editable.length
                              ? `${editable.length} editable preferences`
                              : "No editable preferences available."}
                        </p>
                      </div>
                    </div>

                    <Toggle
                      label={`${code} notifications`}
                      enabled={enabled}
                      disabled={!available || !editable.length}
                      onChange={() => toggleChannel(code)}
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
                      disabled={
                        !item.preference ||
                        !item.preference.editable ||
                        item.mandatory
                      }
                      onChange={() => toggleSetting(item)}
                    />
                  </div>
                );
              })}

              {!settings.length && (
                <p className="p-6 text-center text-sm text-gray-500">
                  No notification categories are currently available.
                </p>
              )}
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
                Critical security and account-related alerts may be
                mandatory and cannot be disabled.
              </p>
            </div>
          </div>

          {/* Save */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !hasChanges}
              className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Preferences"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
