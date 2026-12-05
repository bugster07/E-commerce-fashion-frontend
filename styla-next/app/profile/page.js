
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const initialProfile = {
  name: "Styla User",
  email: "user@example.com",
  phone: "",
  gender: "Prefer not to say",
};

export default function ProfilePage() {
  const [profile, setProfile] = useState(initialProfile);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem("styla_profile") || "null"
      );

      if (stored) setProfile({ ...initialProfile, ...stored });
    } catch (error) {
      console.error("Unable to load profile:", error);
    }
  }, []);

  const updateProfile = (field, value) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const saveProfile = (event) => {
    event.preventDefault();

    localStorage.setItem("styla_profile", JSON.stringify(profile));
    setEditing(false);
    setSaved(true);

    setTimeout(() => setSaved(false), 2500);
  };

  const menuItems = [
    { id: "profile", icon: "👤", label: "Personal Information" },
    { id: "orders", icon: "📦", label: "My Orders" },
    { id: "addresses", icon: "📍", label: "Saved Addresses" },
    { id: "settings", icon: "⚙️", label: "Account Settings" },
  ];

  return (
    <main className="min-h-screen bg-[#F5F5F6] px-4 py-8 dark:bg-gray-950 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">

        {/* BREADCRUMB */}
        <Link
          href="/"
          className="mb-6 inline-block text-sm font-semibold text-gray-500 hover:text-[#FF3F6C]"
        >
          ← Back to Store
        </Link>

        {/* PAGE HEADER */}
        <div className="mb-8">
          <p className="text-xs font-extrabold tracking-[0.25em] text-[#FF3F6C]">
            YOUR ACCOUNT
          </p>

          <h1 className="mt-2 text-3xl font-black text-[#282C3F] dark:text-white">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Manage your personal information and account preferences.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">

          {/* SIDEBAR */}
          <aside className="h-fit overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">

            {/* USER CARD */}
            <div className="border-b border-gray-100 bg-gradient-to-br from-rose-50 to-white p-6 dark:border-gray-800 dark:from-rose-950/30 dark:to-gray-900">
              <div className="flex items-center gap-4">
                <div className="grid h-14 w-14 place-items-center rounded-full bg-[#FF3F6C] text-2xl font-black text-white">
                  {profile.name?.charAt(0).toUpperCase() || "U"}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate font-extrabold text-[#282C3F] dark:text-white">
                    {profile.name}
                  </h2>

                  <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                    {profile.email}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-[10px] font-extrabold tracking-[0.2em] text-[#FF3F6C]">
                WELCOME TO STYLA
              </p>
            </div>

            {/* MENU */}
            <nav className="p-3">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setEditing(false);
                  }}
                  className={`mb-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                    activeTab === item.id
                      ? "bg-rose-50 text-[#FF3F6C] dark:bg-rose-950/40"
                      : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                  }`}
                >
                  <span>{item.icon}</span>
                  {item.label}
                  {activeTab === item.id && (
                    <span className="ml-auto text-[#FF3F6C]">›</span>
                  )}
                </button>
              ))}

              <div className="my-3 border-t border-gray-100 dark:border-gray-800" />

              <Link
                href="/wishlist"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-rose-50 hover:text-[#FF3F6C] dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <span>♡</span>
                My Wishlist
                <span className="ml-auto">→</span>
              </Link>

              <Link
                href="/"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <span>🏠</span>
                Back to Store
              </Link>
            </nav>
          </aside>

          {/* MAIN CONTENT */}
          <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-8">

            {/* PERSONAL INFORMATION */}
            {activeTab === "profile" && (
              <>
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-black text-[#282C3F] dark:text-white">
                      Personal Information
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Update your personal details.
                    </p>
                  </div>

                  {!editing && (
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="rounded-lg border border-[#FF3F6C] px-5 py-2.5 text-xs font-extrabold text-[#FF3F6C] transition hover:bg-rose-50"
                    >
                      EDIT PROFILE
                    </button>
                  )}
                </div>

                {saved && (
                  <p className="mb-5 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-700">
                    Profile updated successfully!
                  </p>
                )}

                <form onSubmit={saveProfile} className="space-y-6">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-200">
                      Full Name
                    </label>

                    <input
                      type="text"
                      value={profile.name}
                      disabled={!editing}
                      required
                      onChange={(e) =>
                        updateProfile("name", e.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#FF3F6C] disabled:opacity-70 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-200">
                      Email Address
                    </label>

                    <input
                      type="email"
                      value={profile.email}
                      disabled={!editing}
                      required
                      onChange={(e) =>
                        updateProfile("email", e.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#FF3F6C] disabled:opacity-70 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-200">
                      Mobile Number
                    </label>

                    <input
                      type="tel"
                      value={profile.phone}
                      disabled={!editing}
                      placeholder="Enter mobile number"
                      onChange={(e) =>
                        updateProfile("phone", e.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#FF3F6C] disabled:opacity-70 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-200">
                      Gender
                    </label>

                    <select
                      value={profile.gender}
                      disabled={!editing}
                      onChange={(e) =>
                        updateProfile("gender", e.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#FF3F6C] disabled:opacity-70 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    >
                      <option>Prefer not to say</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>

                  {editing && (
                    <div className="flex flex-wrap gap-3 pt-2">
                      <button
                        type="submit"
                        className="rounded-xl bg-[#FF3F6C] px-7 py-3 text-sm font-extrabold text-white transition hover:bg-[#ed315d]"
                      >
                        SAVE CHANGES
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="rounded-xl border border-gray-200 px-7 py-3 text-sm font-bold text-gray-600 dark:border-gray-700 dark:text-gray-300"
                      >
                        CANCEL
                      </button>
                    </div>
                  )}
                </form>
              </>
            )}

            {/* ORDERS */}
            {activeTab === "orders" && (
              <div className="py-12 text-center">
                <div className="mb-5 text-5xl">📦</div>
                <h2 className="text-xl font-black text-[#282C3F] dark:text-white">
                  No Orders Yet
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Your placed orders will appear here.
                </p>
                <Link
                  href="/"
                  className="mt-6 inline-block rounded-xl bg-[#FF3F6C] px-6 py-3 text-sm font-bold text-white"
                >
                  START SHOPPING
                </Link>
              </div>
            )}

            {/* ADDRESSES */}
            {activeTab === "addresses" && (
              <div>
                <h2 className="text-xl font-black text-[#282C3F] dark:text-white">
                  Saved Addresses
                </h2>

                <div className="mt-6 rounded-xl border border-dashed border-gray-300 p-8 text-center dark:border-gray-700">
                  <span className="text-4xl">📍</span>
                  <p className="mt-3 font-bold text-gray-700 dark:text-white">
                    No saved addresses
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    Your delivery addresses will appear here.
                  </p>
                </div>
              </div>
            )}

            {/* SETTINGS */}
            {activeTab === "settings" && (
              <div>
                <h2 className="text-xl font-black text-[#282C3F] dark:text-white">
                  Account Settings
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Manage your Styla account preferences.
                </p>

                <div className="mt-7 space-y-4">
                  <Link
                    href="/login"
                    className="flex items-center justify-between rounded-xl border border-gray-200 p-4 text-sm font-semibold text-gray-700 hover:border-rose-300 dark:border-gray-700 dark:text-gray-200"
                  >
                    Login Page
                    <span>→</span>
                  </Link>

                  <Link
                    href="/signup"
                    className="flex items-center justify-between rounded-xl border border-gray-200 p-4 text-sm font-semibold text-gray-700 hover:border-rose-300 dark:border-gray-700 dark:text-gray-200"
                  >
                    Create Account
                    <span>→</span>
                  </Link>

                  <Link
                    href="/wishlist"
                    className="flex items-center justify-between rounded-xl border border-gray-200 p-4 text-sm font-semibold text-gray-700 hover:border-rose-300 dark:border-gray-700 dark:text-gray-200"
                  >
                    My Wishlist
                    <span>→</span>
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
