
"use client";

import { useState } from "react";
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
  X,
} from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

export default function AdminProfilePage() {
  const [profile, setProfile] = useState({
    firstName: "Super",
    lastName: "Admin",
    email: "admin@styla.com",
    phone: "+91 9876543210",
    designation: "Super Administrator",
    department: "Platform Management",
    bio: "Managing the Styla platform and administrative operations.",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [avatar, setAvatar] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const updateProfile = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    setIsEditing(false);
    alert("Profile updated in preview mode.");
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();

    if (passwords.newPassword.length < 8) {
      alert("New password must contain at least 8 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirm) {
      alert("New password and confirm password do not match.");
      return;
    }

    alert("Password form validated in preview mode. No password was changed.");

    setPasswords({
      current: "",
      newPassword: "",
      confirm: "",
    });

    setShowPasswordForm(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image size should be less than 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your Super Admin account and personal information.
          </p>
        </div>

        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              form="profile-form"
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <Save size={16} />
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Preview Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">Preview Mode</p>
        <p className="mt-1 text-xs text-amber-700">
          Profile changes are stored temporarily in frontend state. Password
          updates and profile persistence are not connected to the backend.
        </p>
      </div>

      {/* Profile Banner */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-red-700 via-red-600 to-rose-400" />

        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <div className="-mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-red-50 text-3xl font-bold text-red-600 shadow-sm">
            {avatar ? (
              <img
                src={avatar}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`
            )}
          </div>

          <div className="flex-1 pt-2 sm:pb-1">
            <h2 className="text-xl font-bold text-gray-900">
              {profile.firstName} {profile.lastName}
            </h2>
            <p className="mt-1 text-sm text-gray-500">{profile.designation}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                Active Account
              </span>
              <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                Super Admin
              </span>
            </div>
          </div>

          {isEditing && (
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">
              <Camera size={16} />
              Change Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          )}
        </div>
      </section>

      {/* Profile Form */}
      <form
        id="profile-form"
        onSubmit={handleProfileSave}
        className="space-y-6"
      >
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
              <User size={20} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Personal Information</h2>
              <p className="mt-1 text-xs text-gray-500">
                Your basic account details.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                First Name
              </label>
              <input
                required
                disabled={!isEditing}
                value={profile.firstName}
                onChange={(e) => updateProfile("firstName", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Last Name
              </label>
              <input
                required
                disabled={!isEditing}
                value={profile.lastName}
                onChange={(e) => updateProfile("lastName", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Mail size={15} /> Email Address
              </label>
              <input
                required
                type="email"
                disabled={!isEditing}
                value={profile.email}
                onChange={(e) => updateProfile("email", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Phone size={15} /> Phone Number
              </label>
              <input
                disabled={!isEditing}
                value={profile.phone}
                onChange={(e) => updateProfile("phone", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Designation
              </label>
              <input
                disabled={!isEditing}
                value={profile.designation}
                onChange={(e) => updateProfile("designation", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Department
              </label>
              <input
                disabled={!isEditing}
                value={profile.department}
                onChange={(e) => updateProfile("department", e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Bio
              </label>
              <textarea
                rows={4}
                disabled={!isEditing}
                value={profile.bio}
                onChange={(e) => updateProfile("bio", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </section>
      </form>

      {/* Account Information */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Account Information</h2>
            <p className="mt-1 text-xs text-gray-500">
              Administrative account details.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-gray-500">Account Role</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              Super Administrator
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Account Status</p>
            <p className="mt-1 text-sm font-semibold text-green-700">
              Active
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Member Since</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gray-800">
              <CalendarDays size={15} className="text-gray-400" />
              01 January 2026
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Last Login</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              Sample account data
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
              <h2 className="font-bold text-gray-900">Password & Security</h2>
              <p className="mt-1 text-xs text-gray-500">
                Manage your account password.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowPasswordForm(!showPasswordForm)}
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
            <div className="relative">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Current Password
              </label>
              <input
                required
                type={showCurrentPassword ? "text" : "password"}
                value={passwords.current}
                onChange={(e) =>
                  setPasswords({ ...passwords, current: e.target.value })
                }
                className={inputClass}
                placeholder="Enter current password"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-4 top-10 text-gray-400"
              >
                {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="relative">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                New Password
              </label>
              <input
                required
                minLength={8}
                type={showNewPassword ? "text" : "password"}
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    newPassword: e.target.value,
                  })
                }
                className={inputClass}
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-4 top-10 text-gray-400"
              >
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Confirm New Password
              </label>
              <input
                required
                minLength={8}
                type="password"
                value={passwords.confirm}
                onChange={(e) =>
                  setPasswords({ ...passwords, confirm: e.target.value })
                }
                className={inputClass}
                placeholder="Confirm new password"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                <LockKeyhole size={16} />
                Update Password
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
