
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Camera,
  Save,
  LockKeyhole,
  Eye,
  EyeOff,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Info,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const PROFILE_API = "/accounts/profile/";
const PASSWORD_API = "/accounts/change-password/";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400";

const emptyPasswords = {
  current: "",
  newPassword: "",
  confirm: "",
};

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

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusStyle(status) {
  switch (status?.toLowerCase()) {
    case "active":
      return "bg-green-50 text-green-700";
    case "suspended":
    case "blocked":
      return "bg-red-50 text-red-700";
    case "inactive":
      return "bg-gray-100 text-gray-600";
    default:
      return "bg-blue-50 text-blue-700";
  }
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-6 flex items-center gap-3">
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

function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
  placeholder,
  minLength,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>

      <div className="relative">
        <input
          required
          minLength={minLength}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          className={`${inputClass} pr-12`}
          placeholder={placeholder}
          autoComplete="new-password"
        />

        <button
          type="button"
          onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export default function AdminProfilePage() {
  const [profile, setProfile] = useState({
    id: null,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    status: "",
    roles: [],
    createdAt: null,
    lastLogin: null,
    emailVerified: false,
    phoneVerified: false,
  });

  const [originalProfile, setOriginalProfile] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwords, setPasswords] = useState(emptyPasswords);

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest(PROFILE_API);

      const nextProfile = {
        id: data?.id ?? null,
        firstName: data?.first_name || "",
        lastName: data?.last_name || "",
        email: data?.email || "",
        phone: data?.phone || "",
        status: data?.status || "",
        roles: Array.isArray(data?.roles) ? data.roles : [],
        createdAt: data?.created_at || null,
        lastLogin: data?.last_login || null,
        emailVerified: Boolean(data?.email_verified),
        phoneVerified: Boolean(data?.phone_verified),
      };

      setProfile(nextProfile);
      setOriginalProfile(nextProfile);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const updateProfile = (key, value) => {
    setProfile((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSuccess("");
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();

    if (!profile.firstName.trim() || !profile.lastName.trim()) {
      setError("First name and last name are required.");
      return;
    }

    try {
      setSavingProfile(true);
      setError("");
      setSuccess("");

      const response = await apiRequest(PROFILE_API, {
        method: "PATCH",
        body: {
          first_name: profile.firstName.trim(),
          last_name: profile.lastName.trim(),
          phone: profile.phone.trim(),
        },
      });

      const updatedProfile = {
        ...profile,
        id: response?.id ?? profile.id,
        firstName: response?.first_name ?? profile.firstName,
        lastName: response?.last_name ?? profile.lastName,
        email: response?.email ?? profile.email,
        phone: response?.phone ?? profile.phone,
        status: response?.status ?? profile.status,
        roles: Array.isArray(response?.roles)
          ? response.roles
          : profile.roles,
        createdAt: response?.created_at ?? profile.createdAt,
        lastLogin: response?.last_login ?? profile.lastLogin,
        emailVerified:
          response?.email_verified ?? profile.emailVerified,
        phoneVerified:
          response?.phone_verified ?? profile.phoneVerified,
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);
      setIsEditing(false);

      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    if (originalProfile) {
      setProfile(originalProfile);
    }

    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  const handlePasswordUpdate = async (event) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (!passwords.current) {
      setPasswordError("Please enter your current password.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (passwords.newPassword !== passwords.confirm) {
      setPasswordError(
        "New password and confirm password do not match."
      );
      return;
    }

    if (passwords.current === passwords.newPassword) {
      setPasswordError(
        "New password must be different from your current password."
      );
      return;
    }

    try {
      setSavingPassword(true);

      await apiRequest(PASSWORD_API, {
        method: "POST",
        body: {
          old_password: passwords.current,
          new_password: passwords.newPassword,
          new_password_confirm: passwords.confirm,
        },
      });

      setPasswords(emptyPasswords);
      setShowPasswordForm(false);

      setPasswordSuccess(
        "Password changed successfully. Please sign in again if your session expires."
      );
    } catch (err) {
      setPasswordError(getErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const closePasswordForm = () => {
    if (savingPassword) return;

    setPasswords(emptyPasswords);
    setPasswordError("");
    setShowPasswordForm(false);
  };

  const fullName =
    `${profile.firstName} ${profile.lastName}`.trim() || "Administrator";

  const initials =
    `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase() ||
    "AD";

  const roleNames = profile.roles
    .map((role) =>
      typeof role === "string" ? role : role?.name || role?.code
    )
    .filter(Boolean);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-gray-50">
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <RefreshCw size={19} className="animate-spin" />
          Loading admin profile...
        </div>
      </div>
    );
  }

  if (error && !profile.id) {
    return (
      <div className="space-y-4 rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
        <Notice type="error">{error}</Notice>

        <button
          onClick={loadProfile}
          className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Profile
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your Super Admin account and personal information.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadProfile}
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {!isEditing ? (
            <button
              type="button"
              onClick={() => {
                setIsEditing(true);
                setError("");
                setSuccess("");
              }}
              className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              Edit Profile
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={savingProfile}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                form="profile-form"
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {savingProfile ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}

                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Notifications */}
      {error && profile.id && (
        <Notice type="error">
          <div className="flex items-center justify-between gap-3">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={17} />
            </button>
          </div>
        </Notice>
      )}

      {success && (
        <Notice type="success">
          <div className="flex items-center justify-between gap-3">
            <span>{success}</span>
            <button onClick={() => setSuccess("")}>
              <X size={17} />
            </button>
          </div>
        </Notice>
      )}

      {passwordSuccess && (
        <Notice type="success">
          <div className="flex items-center justify-between gap-3">
            <span>{passwordSuccess}</span>
            <button onClick={() => setPasswordSuccess("")}>
              <X size={17} />
            </button>
          </div>
        </Notice>
      )}

      {/* Profile Banner */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-red-700 via-red-600 to-rose-400" />

        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <div className="-mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-red-50 text-3xl font-bold text-red-600 shadow-sm">
            {initials}
          </div>

          <div className="flex-1 pt-2 sm:pb-1">
            <h2 className="text-xl font-bold text-gray-900">
              {fullName}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {roleNames.length ? roleNames.join(", ") : "Administrator"}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(profile.status)}`}
              >
                {profile.status || "Status unavailable"}
              </span>

              {roleNames.map((role) => (
                <span
                  key={role}
                  className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>

          <div className="sm:pb-1">
            <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-400">
              <Camera size={16} />
              Photo upload unavailable
            </span>
          </div>
        </div>
      </section>

      {/* Profile Form */}
      <form
        id="profile-form"
        onSubmit={handleProfileSave}
        className="space-y-6"
      >
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            icon={User}
            title="Personal Information"
            description="Your basic account details."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                First Name
              </label>

              <input
                required
                maxLength={100}
                disabled={!isEditing}
                value={profile.firstName}
                onChange={(e) =>
                  updateProfile("firstName", e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Last Name
              </label>

              <input
                required
                maxLength={100}
                disabled={!isEditing}
                value={profile.lastName}
                onChange={(e) =>
                  updateProfile("lastName", e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Mail size={15} />
                Email Address
              </label>

              <input
                required
                type="email"
                disabled
                value={profile.email}
                className={inputClass}
              />

              <p className="mt-1 text-xs text-gray-400">
                Email is read-only in the current profile API.
              </p>
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Phone size={15} />
                Phone Number
              </label>

              <input
                maxLength={16}
                disabled={!isEditing}
                value={profile.phone}
                onChange={(e) =>
                  updateProfile("phone", e.target.value)
                }
                className={inputClass}
              />
            </div>
          </div>
        </section>
      </form>

      {/* Account Information */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeading
          icon={ShieldCheck}
          title="Account Information"
          description="Administrative account details retrieved from the backend."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-gray-500">Account ID</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {profile.id ?? "Not available"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Account Role</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {roleNames.join(", ") || "No active role returned"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Account Status</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {profile.status || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Member Since</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gray-800">
              <CalendarDays size={15} className="text-gray-400" />
              {formatDate(profile.createdAt)}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Last Login</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {formatDateTime(profile.lastLogin)}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Email Verification</p>
            <p
              className={`mt-1 text-sm font-semibold ${
                profile.emailVerified
                  ? "text-green-700"
                  : "text-orange-600"
              }`}
            >
              {profile.emailVerified ? "Verified" : "Not Verified"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Phone Verification</p>
            <p
              className={`mt-1 text-sm font-semibold ${
                profile.phoneVerified
                  ? "text-green-700"
                  : "text-orange-600"
              }`}
            >
              {profile.phoneVerified ? "Verified" : "Not Verified"}
            </p>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
              <LockKeyhole size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Password & Security
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Change your account password securely.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowPasswordForm((previous) => !previous);
              setPasswordError("");
              setPasswordSuccess("");
            }}
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            {showPasswordForm ? "Close" : "Change Password"}
          </button>
        </div>

        {showPasswordForm && (
          <form
            onSubmit={handlePasswordUpdate}
            className="mt-6 space-y-4 border-t border-gray-100 pt-5"
          >
            {passwordError && (
              <Notice type="error">{passwordError}</Notice>
            )}

            <PasswordField
              label="Current Password"
              value={passwords.current}
              visible={showCurrentPassword}
              onChange={(e) =>
                setPasswords((previous) => ({
                  ...previous,
                  current: e.target.value,
                }))
              }
              onToggle={() =>
                setShowCurrentPassword((previous) => !previous)
              }
              placeholder="Enter current password"
            />

            <PasswordField
              label="New Password"
              value={passwords.newPassword}
              visible={showNewPassword}
              onChange={(e) =>
                setPasswords((previous) => ({
                  ...previous,
                  newPassword: e.target.value,
                }))
              }
              onToggle={() =>
                setShowNewPassword((previous) => !previous)
              }
              placeholder="Enter new password"
              minLength={8}
            />

            <PasswordField
              label="Confirm New Password"
              value={passwords.confirm}
              visible={showConfirmPassword}
              onChange={(e) =>
                setPasswords((previous) => ({
                  ...previous,
                  confirm: e.target.value,
                }))
              }
              onToggle={() =>
                setShowConfirmPassword((previous) => !previous)
              }
              placeholder="Confirm new password"
              minLength={8}
            />

            <p className="text-xs text-gray-400">
              Password must contain at least 8 characters.
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={closePasswordForm}
                disabled={savingPassword}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {savingPassword ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <LockKeyhole size={16} />
                )}

                {savingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Unsupported Fields Notice */}
      <Notice type="info">
        Profile photo, designation, department and bio are not part of the
        documented profile API. These fields are intentionally not editable
        until backend support is available.
      </Notice>
    </div>
  );
}
