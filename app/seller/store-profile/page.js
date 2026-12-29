
"use client";

import { useEffect, useState } from "react";
import {
  Store,
  Globe,
  MapPin,
  Mail,
  Save,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { apiRequest } from "../../../lib/api";

const initialForm = {
  store_name: "",
  public_email: "",
  public_phone: "",
  website_url: "",
  store_description: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "IN",
  instagram: "",
  facebook: "",
  linkedin: "",
  youtube: "",
  x: "",
};

export default function StoreProfilePage() {
  const [form, setForm] = useState(initialForm);
  const [media, setMedia] = useState(null);
  const [profileMeta, setProfileMeta] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // Load seller store profile
  const fetchStoreProfile = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await apiRequest(
        "vendor/store-profile/",
        {
          method: "GET",
          authenticated: true,
        }
      );

      const data = response?.data ?? response;

      const address = data?.public_address || {};
      const social = data?.social_links || {};

      setForm({
        store_name: data?.store_name || "",
        public_email: data?.public_email || "",
        public_phone: data?.public_phone || "",
        website_url: data?.website_url || "",
        store_description: data?.store_description || "",

        address_line_1: address?.address_line_1 || "",
        address_line_2: address?.address_line_2 || "",
        city: address?.city || "",
        state: address?.state || "",
        postal_code: address?.postal_code || "",
        country: address?.country || "IN",

        instagram: social?.instagram || "",
        facebook: social?.facebook || "",
        linkedin: social?.linkedin || "",
        youtube: social?.youtube || "",
        x: social?.x || "",
      });

      setMedia(data?.media || null);
      setProfileMeta({
        status: data?.status,
        kyc_verified: data?.kyc_verified,
        is_publicly_visible: data?.is_publicly_visible,
        allowed_actions: data?.allowed_actions || [],
      });
    } catch (error) {
      console.error("Store profile fetch error:", error);

      showMessage(
        error?.message || "Unable to load store profile.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreProfile();
  }, []);

  // Update store profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (
      form.website_url &&
      !form.website_url.startsWith("https://")
    ) {
      showMessage(
        "Website URL must start with https://",
        "error"
      );
      return;
    }

    const payload = {
      store_name: form.store_name.trim(),
      store_description: form.store_description.trim(),
      public_email: form.public_email.trim(),
      public_phone: form.public_phone.trim(),
      website_url: form.website_url.trim(),

      public_address: {
        address_line_1: form.address_line_1.trim(),
        address_line_2: form.address_line_2.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postal_code: form.postal_code.trim(),
        country: form.country.trim().toUpperCase(),
      },

      social_links: {
        instagram: form.instagram.trim(),
        facebook: form.facebook.trim(),
        linkedin: form.linkedin.trim(),
        youtube: form.youtube.trim(),
        x: form.x.trim(),
      },
    };

    try {
      setSaving(true);
      setMessage("");

      const response = await apiRequest(
        "vendor/store-profile/",
        {
          method: "PATCH",
          authenticated: true,
          body: payload,
        }
      );

      const data = response?.data ?? response;

      // Update form with server response
      if (data?.public_address || data?.social_links) {
        const address = data.public_address || {};
        const social = data.social_links || {};

        setForm((prev) => ({
          ...prev,
          store_name: data.store_name ?? prev.store_name,
          store_description:
            data.store_description ?? prev.store_description,
          public_email: data.public_email ?? prev.public_email,
          public_phone: data.public_phone ?? prev.public_phone,
          website_url: data.website_url ?? prev.website_url,

          address_line_1:
            address.address_line_1 ?? prev.address_line_1,
          address_line_2:
            address.address_line_2 ?? prev.address_line_2,
          city: address.city ?? prev.city,
          state: address.state ?? prev.state,
          postal_code:
            address.postal_code ?? prev.postal_code,
          country: address.country ?? prev.country,

          instagram: social.instagram ?? prev.instagram,
          facebook: social.facebook ?? prev.facebook,
          linkedin: social.linkedin ?? prev.linkedin,
          youtube: social.youtube ?? prev.youtube,
          x: social.x ?? prev.x,
        }));
      }

      showMessage("Store profile updated successfully!");
    } catch (error) {
      console.error("Store profile update error:", error);

      showMessage(
        error?.message || "Failed to update store profile.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-800 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-50 disabled:bg-gray-50";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700";

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-red-500" size={30} />
          <p className="text-sm text-gray-500">
            Loading store profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Store Profile
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your store identity and public business information.
        </p>
      </div>

      {/* Profile Status */}
      {profileMeta && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-100 bg-white p-4">
          <div className="flex items-center gap-2 text-sm">
            <ShieldCheck
              size={18}
              className={
                profileMeta.kyc_verified
                  ? "text-green-600"
                  : "text-amber-500"
              }
            />
            <span className="text-gray-600">
              KYC:
            </span>
            <span className="font-semibold text-gray-800">
              {profileMeta.kyc_verified
                ? "Verified"
                : "Not verified"}
            </span>
          </div>

          <span className="hidden h-5 w-px bg-gray-200 sm:block" />

          <div className="text-sm text-gray-600">
            Store status:{" "}
            <span className="font-semibold text-gray-800">
              {profileMeta.status || "Unavailable"}
            </span>
          </div>

          <span className="hidden h-5 w-px bg-gray-200 sm:block" />

          <div className="text-sm text-gray-600">
            Visibility:{" "}
            <span className="font-semibold text-gray-800">
              {profileMeta.is_publicly_visible
                ? "Public"
                : "Not public"}
            </span>
          </div>
        </div>
      )}

      {/* Feedback */}
      {message && (
        <div
          className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${
            messageType === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {messageType === "error" ? (
            <AlertCircle size={18} className="shrink-0" />
          ) : (
            <CheckCircle2 size={18} className="shrink-0" />
          )}
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Store Branding */}
        <section className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-gray-100 p-5">
            <Store size={19} className="text-red-500" />
            <h2 className="font-semibold text-gray-900">
              Store Branding
            </h2>
          </div>

          <div className="p-5">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
                {media?.logo_url ? (
                  <img
                    src={media.logo_url}
                    alt="Store logo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon size={32} className="text-gray-300" />
                )}
              </div>

              <div>
                <p className="font-semibold text-gray-800">
                  Store Logo
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  {media?.logo_upload_enabled
                    ? "Logo upload is enabled."
                    : "Logo upload is currently unavailable on this deployment."}
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  {media?.logo_url
                    ? "Your current store logo."
                    : "No store logo uploaded."}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Store Name *
                </label>
                <input
                  required
                  maxLength={150}
                  value={form.store_name}
                  onChange={(e) =>
                    updateField("store_name", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Website URL
                </label>
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={form.website_url}
                  onChange={(e) =>
                    updateField("website_url", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Store Description
                </label>
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={form.store_description}
                  onChange={(e) =>
                    updateField("store_description", e.target.value)
                  }
                  className={`${inputClass} resize-none`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Contact Details */}
        <section className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-gray-100 p-5">
            <Mail size={19} className="text-red-500" />
            <h2 className="font-semibold text-gray-900">
              Contact Information
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                Business Email
              </label>
              <input
                type="email"
                value={form.public_email}
                onChange={(e) =>
                  updateField("public_email", e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Phone Number
              </label>
              <input
                type="tel"
                maxLength={20}
                value={form.public_phone}
                onChange={(e) =>
                  updateField("public_phone", e.target.value)
                }
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Store Address */}
        <section className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-gray-100 p-5">
            <MapPin size={19} className="text-red-500" />
            <h2 className="font-semibold text-gray-900">
              Store Address
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass}>
                Address Line 1
              </label>
              <input
                value={form.address_line_1}
                onChange={(e) =>
                  updateField("address_line_1", e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Address Line 2
              </label>
              <input
                value={form.address_line_2}
                onChange={(e) =>
                  updateField("address_line_2", e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>City</label>
              <input
                value={form.city}
                onChange={(e) =>
                  updateField("city", e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>State</label>
              <input
                value={form.state}
                onChange={(e) =>
                  updateField("state", e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>PIN Code</label>
              <input
                value={form.postal_code}
                onChange={(e) =>
                  updateField("postal_code", e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Country Code</label>
              <input
                maxLength={2}
                value={form.country}
                onChange={(e) =>
                  updateField(
                    "country",
                    e.target.value.toUpperCase()
                  )
                }
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Social Links */}
        <section className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-gray-100 p-5">
            <Globe size={19} className="text-red-500" />
            <h2 className="font-semibold text-gray-900">
              Social Media
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
            {[
              ["instagram", "Instagram URL"],
              ["facebook", "Facebook URL"],
              ["linkedin", "LinkedIn URL"],
              ["youtube", "YouTube URL"],
              ["x", "X URL"],
            ].map(([key, label]) => (
              <div key={key}>
                <label className={labelClass}>{label}</label>
                <input
                  type="url"
                  placeholder="https://"
                  value={form[key]}
                  onChange={(e) =>
                    updateField(key, e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Save */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}

            {saving ? "Saving..." : "Save Store Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
