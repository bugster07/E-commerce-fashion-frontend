"use client";

import { useEffect, useState } from "react";
import { apiRequest, apiUpload } from "../../../lib/api";
import {
  Store,
  Upload,
  Globe,
  MapPin,
  Mail,
  Save,
  Image as ImageIcon,
} from "lucide-react";

export default function StoreProfilePage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    website: "",
    description: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    instagram: "",
  });
  const [profile, setProfile] = useState(null);
  const [addressDirty, setAddressDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logo, setLogo] = useState(null);
  const [message, setMessage] = useState("");

  const fill = (data) => {
    const a = data.public_address || {};
    setProfile(data);
    setAddressDirty(false);
    setForm({
      name: data.store_name || "",
      email: data.public_email || "",
      phone: data.public_phone || "",
      website: data.website_url || "",
      description: data.store_description || "",
      address: a.address_line_1 || "",
      city: a.city || "",
      state: a.state || "",
      pincode: a.postal_code || "",
      instagram: data.social_links?.instagram || "",
    });
  };

  useEffect(() => {
    apiRequest("vendor/store-profile/")
      .then(fill)
      .catch((err) => setMessage(err.message));
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (["address", "city", "state", "pincode"].includes(key)) {
      setAddressDirty(true);
    }
  };

  const handleLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    const body = new FormData();
    body.append("file", file);

    try {
      await apiUpload("vendor/store-profile/logo/", body);
      setLogo(URL.createObjectURL(file));
      setMessage("Logo uploaded.");
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const social = { ...(profile.social_links || {}) };
    if (form.instagram.trim()) social.instagram = form.instagram.trim();
    else delete social.instagram;

    const body = {
      store_name: form.name.trim(),
      store_description: form.description,
      public_email: form.email.trim(),
      public_phone: form.phone.trim(),
      website_url: form.website.trim(),
      social_links: social,
    };

    // Send the address only when edited, so stored values are not wiped.
    if (addressDirty) {
      body.public_address = {
        ...(profile.public_address || {}),
        address_line_1: form.address,
        city: form.city,
        state: form.state,
        postal_code: form.pincode,
        country: profile.public_address?.country || "IN",
      };
    }

    try {
      fill(
        await apiRequest("vendor/store-profile/", { method: "PATCH", body })
      );
      setMessage("Store profile saved.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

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

      {message && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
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
                {logo ? (
                  <img
                    src={logo}
                    alt="Store logo preview"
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
                  Upload a square image for your store branding.
                </p>

                <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  <Upload size={15} />
                  Upload Logo

                  <input
                    type="file"
                    accept="image/*"
                    disabled={!profile?.media?.logo_upload_enabled}
                    onChange={handleLogo}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Store Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Website URL
                </label>
                <input
                  type="url"
                  value={form.website}
                  onChange={(e) => updateField("website", e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Store Description
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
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
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Business Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-red-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-red-400"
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
            {[
              ["address", "Street Address"],
              ["city", "City"],
              ["state", "State"],
              ["pincode", "PIN Code"],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  {label}
                </label>
                <input
                  value={form[key]}
                  onChange={(e) => updateField(key, e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-red-400"
                />
              </div>
            ))}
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

          <div className="p-5">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagram}
              onChange={(e) => updateField("instagram", e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-red-400"
            />
          </div>
        </section>

        {/* Save */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || !profile}
            className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Store Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}