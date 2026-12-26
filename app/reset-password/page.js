
"use client";

import { useState } from "react";
import Link from "next/link";
import AuthLayout from "../../components/AuthLayout";
import { apiRequest } from "../../lib/api";

export default function ResetPasswordPage() {
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match. Please try again.");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const uid = params.get("uid");
    const token = params.get("token");
    if (!uid || !token) {
      setMessage("Open the password reset link sent to your email to continue.");
      return;
    }

    try {
      const result = await apiRequest("accounts/reset-password/", {
        method: "POST",
        body: {
          uid,
          token,
          new_password: password,
          new_password_confirm: confirmPassword,
        },
      });
      setSuccess(true);
      setMessage(result.message || "Your password has been reset. You can now sign in.");
    } catch (error) {
      setMessage(error.message || "Unable to reset your password.");
    }
  }

  return (
    <AuthLayout
      mode="login"
      title="Create a new password"
      subtitle="Choose a strong password to secure your Styla account."
    >
      {!success ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-bold text-[#282C3F]">
              New Password
            </label>
            <input
              type="password"
              name="password"
              placeholder="Enter new password"
              autoComplete="new-password"
              minLength={8}
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#FF3F6C] focus:bg-white focus:ring-4 focus:ring-rose-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-[#282C3F]">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm new password"
              autoComplete="new-password"
              minLength={8}
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#FF3F6C] focus:bg-white focus:ring-4 focus:ring-rose-100"
            />
          </div>

          {message && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700"
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#FF3F6C] py-4 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#ed315d]"
          >
            UPDATE PASSWORD
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-green-100 bg-green-50 p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-2xl text-green-600">
            ✓
          </div>
          <h2 className="text-lg font-extrabold text-[#282C3F]">
            Password updated!
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            {message}
          </p>
          <Link
            href="/login"
            className="mt-5 inline-block text-sm font-bold text-[#FF3F6C] hover:underline"
          >
            Go to Login →
          </Link>
        </div>
      )}

      {!success && (
        <div className="mt-7 text-center">
          <Link
            href="/login"
            className="text-sm font-bold text-[#FF3F6C] hover:underline"
          >
            ← Back to Login
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
