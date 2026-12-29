
"use client";

import { useEffect, useRef, useState } from "react";
import {
  User,
  Camera,
  Mail,
  Phone,
  Lock,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function SellerAccountProfilePage() {
  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    role: "Seller",
  });

  const [avatar, setAvatar] = useState(null);
  const avatarUrlRef = useRef(null);

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // Load account profile
  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      try {
        const data = await apiRequest("accounts/profile/", {
          method: "GET",
          authenticated: true,
        });

        if (!mounted) return;

        const roles = Array.isArray(data?.roles)
          ? data.roles
              .map((role) =>
                typeof role === "string" ? role : role?.name
              )
              .filter(Boolean)
          : [];

        setProfile({
          first_name: data?.first_name ?? "",
          last_name: data?.last_name ?? "",
          email: data?.email ?? "",
          phone: data?.phone ?? "",
          role: roles.length ? roles.join(", ") : "Seller",
        });
      } catch (error) {
        if (!mounted) return;

        showMessage(
          error?.status === 401
            ? "Your session has expired. Please log in again."
            : error?.status === 403
              ? "You do not have permission to view this profile."
              : error?.message || "Unable to load your profile.",
          "error"
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      mounted = false;

      if (avatarUrlRef.current) {
        URL.revokeObjectURL(avatarUrlRef.current);
      }
    };
  }, []);

  const updateProfile = (key, value) => {
    setProfile((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updatePassword = (key, value) => {
    setPasswords((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Local avatar preview only
  const handleAvatar = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showMessage("Please choose a valid image file.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showMessage("Image size must be less than 5 MB.", "error");
      event.target.value = "";
      return;
    }

    if (avatarUrlRef.current) {
      URL.revokeObjectURL(avatarUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);

    avatarUrlRef.current = previewUrl;
    setAvatar(previewUrl);

    showMessage(
      "Image preview updated. Profile picture upload is not available yet.",
      "info"
    );
  };

  // Update account profile
  const saveProfile = async (event) => {
    event.preventDefault();
    setMessage("");

    const firstName = profile.first_name.trim();
    const lastName = profile.last_name.trim();
    const phone = profile.phone.trim();

    if (!firstName) {
      showMessage("First name is required.", "error");
      return;
    }

    setSavingProfile(true);

    try {
      const payload = {
        first_name: firstName,
        last_name: lastName,
        phone,
      };

      const data = await apiRequest("accounts/profile/", {
        method: "PATCH",
        authenticated: true,
        body: payload,
      });

      setProfile((prev) => ({
        ...prev,
        first_name: data?.first_name ?? firstName,
        last_name: data?.last_name ?? lastName,
        phone: data?.phone ?? phone,
      }));

      showMessage("Profile updated successfully.");
    } catch (error) {
      showMessage(
        error?.message || "Unable to update your profile.",
        "error"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Change account password
  const changePassword = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!passwords.current) {
      showMessage("Please enter your current password.", "error");
      return;
    }

    if (passwords.new.length < 8) {
      showMessage(
        "New password must contain at least 8 characters.",
        "error"
      );
      return;
    }

    if (passwords.new !== passwords.confirm) {
      showMessage(
        "New password and confirmation do not match.",
        "error"
      );
      return;
    }

    if (passwords.current === passwords.new) {
      showMessage(
        "New password must be different from your current password.",
        "error"
      );
      return;
    }

    setSavingPassword(true);

    try {
      await apiRequest("accounts/change-password/", {
        method: "POST",
        authenticated: true,
        body: {
          old_password: passwords.current,
          new_password: passwords.new,
          new_password_confirm: passwords.confirm,
        },
      });

      setPasswords({
        current: "",
        new: "",
        confirm: "",
      });

      setShowPassword(false);

      showMessage("Password changed successfully.");
    } catch (error) {
      showMessage(
        error?.message || "Unable to change your password.",
        "error"
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const fullName =
    `${profile.first_name} ${profile.last_name}`.trim() || "Seller";

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Account Profile
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your personal information and login credentials.
        </p>
      </div>

      {/* Feedback */}
      {message && (
        <div
          role="alert"
          className={`rounded-lg border px-4 py-3 text-sm ${
            messageType === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : messageType === "info"
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {message}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-gray-100 bg-white p-10 text-center text-sm text-gray-500 shadow-sm">
          Loading account profile...
        </div>
      ) : (
        <>
          {/* Personal Information */}
          <form
            onSubmit={saveProfile}
            className="rounded-xl border border-gray-100 bg-white shadow-sm"
          >
            <div className="flex items-center gap-2 border-b border-gray-100 p-5">
              <User size={19} className="text-red-500" />
              <h2 className="font-semibold text-gray-900">
                Personal Information
              </h2>
            </div>

            <div className="p-5">
              {/* Avatar */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative h-20 w-20 shrink-0">
                  <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-red-50 text-2xl font-bold text-red-600">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      fullName.charAt(0).toUpperCase()
                    )}
                  </div>

                  <label className="absolute bottom-0 right-0 cursor-pointer rounded-full border-2 border-white bg-red-500 p-2 text-white hover:bg-red-600">
                    <Camera size={14} />
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleAvatar}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    {fullName}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {profile.role}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Profile picture upload is currently unavailable.
                  </p>
                </div>
              </div>

              {/* Fields */}
              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    First Name
                  </label>

                  <div className="relative">
                    <User
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      required
                      value={profile.first_name}
                      onChange={(e) =>
                        updateProfile("first_name", e.target.value)
                      }
                      autoComplete="given-name"
                      className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Last Name
                  </label>

                  <input
                    value={profile.last_name}
                    onChange={(e) =>
                      updateProfile("last_name", e.target.value)
                    }
                    autoComplete="family-name"
                    className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-red-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="email"
                      disabled
                      value={profile.email}
                      className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-500"
                    />
                  </div>

                  <p className="mt-1 text-xs text-gray-400">
                    Email cannot be changed from this page.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) =>
                        updateProfile("phone", e.target.value)
                      }
                      autoComplete="tel"
                      className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Account Role
                  </label>

                  <input
                    disabled
                    value={profile.role}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-500"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={16} />
                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </form>

          {/* Change Password */}
          <form
            onSubmit={changePassword}
            className="rounded-xl border border-gray-100 bg-white shadow-sm"
          >
            <div className="flex items-center gap-2 border-b border-gray-100 p-5">
              <Lock size={19} className="text-red-500" />
              <h2 className="font-semibold text-gray-900">
                Change Password
              </h2>
            </div>

            <div className="space-y-5 p-5">
              {[
                ["current", "Current Password"],
                ["new", "New Password"],
                ["confirm", "Confirm New Password"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    {label}
                  </label>

                  <div className="relative">
                    <input
                      required
                      type={showPassword ? "text" : "password"}
                      value={passwords[key]}
                      onChange={(e) =>
                        updatePassword(key, e.target.value)
                      }
                      placeholder={`Enter ${label.toLowerCase()}`}
                      autoComplete={
                        key === "current"
                          ? "current-password"
                          : "new-password"
                      }
                      className="w-full rounded-lg border border-gray-200 px-4 py-2.5 pr-12 text-sm outline-none focus:border-red-400"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((prev) => !prev)
                      }
                      aria-label={
                        showPassword ? "Hide passwords" : "Show passwords"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>
              ))}

              <p className="text-xs text-gray-400">
                Use at least 8 characters for your new password.
              </p>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Lock size={15} />
                  {savingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
