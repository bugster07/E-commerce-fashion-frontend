
"use client";

import { useState } from "react";
import Link from "next/link";
import AuthLayout from "../../components/AuthLayout";
import { apiRequest } from "../../lib/api";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email")?.toString().trim();

    if (!email) {
      setMessage("Please enter your registered email address.");
      return;
    }

    try {
      const result = await apiRequest("accounts/forgot-password/", {
        method: "POST",
        body: { email },
      });
      setSubmitted(true);
      setMessage(result.message || "If an active account exists with that email, a reset link has been sent.");
    } catch (error) {
      setMessage(error.message || "Unable to submit your password reset request.");
    }
  }

  return (
    <AuthLayout
      mode="login"
      title="Forgot your password?"
      subtitle="Don't worry! Enter your registered email address to continue."
    >
      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-bold text-[#282C3F]">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#FF3F6C] focus:bg-white focus:ring-4 focus:ring-rose-100"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#FF3F6C] py-4 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#ed315d]"
          >
            CONTINUE
          </button>

          {message && (
            <p role="alert" className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
              {message}
            </p>
          )}
        </form>
      ) : (
        <div className="rounded-2xl border border-green-100 bg-green-50 p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-2xl text-green-600">
            ✓
          </div>

          <h2 className="text-lg font-extrabold text-[#282C3F]">
            Request received!
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            {message}
          </p>
        </div>
      )}

      <div className="mt-7 text-center">
        <Link
          href="/login"
          className="text-sm font-bold text-[#FF3F6C] hover:underline"
        >
          ← Back to Login
        </Link>
      </div>
    </AuthLayout>
  );
}
