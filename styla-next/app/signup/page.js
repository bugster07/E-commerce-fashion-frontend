
"use client";

import { useState } from "react";
import Link from "next/link";
import AuthLayout from "../../components/AuthLayout";

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match. Please check again.");
      return;
    }

    setMessage("Signup UI is ready. Connect your authentication backend to create an account.");
  }

  return (
    <AuthLayout
      mode="signup"
      title="Create your account"
      subtitle="Join Styla and discover fashion that matches your personality."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-bold text-[#282C3F]">
            Full Name
          </label>
          <input
            type="text"
            name="fullName"
            placeholder="Enter your full name"
            autoComplete="name"
            required
            minLength={2}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#FF3F6C] focus:bg-white focus:ring-4 focus:ring-rose-100"
          />
        </div>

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

        <div>
          <label className="mb-2 block text-sm font-bold text-[#282C3F]">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create a password"
              autoComplete="new-password"
              minLength={8}
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 pr-20 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#FF3F6C] focus:bg-white focus:ring-4 focus:ring-rose-100"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500 hover:text-[#FF3F6C]"
            >
              {showPassword ? "HIDE" : "SHOW"}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-gray-400">
            Use at least 8 characters.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-[#282C3F]">
            Confirm Password
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 pr-20 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#FF3F6C] focus:bg-white focus:ring-4 focus:ring-rose-100"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500 hover:text-[#FF3F6C]"
            >
              {showConfirmPassword ? "HIDE" : "SHOW"}
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-gray-500">
          <input
            type="checkbox"
            required
            className="mt-1 h-4 w-4 shrink-0 accent-[#FF3F6C]"
          />
          <span>
            I agree to Styla's{" "}
            <Link href="/terms" className="font-bold text-[#FF3F6C] hover:underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-bold text-[#FF3F6C] hover:underline">
              Privacy Policy
            </Link>.
          </span>
        </label>

        <button
          type="submit"
          className="w-full rounded-xl bg-[#FF3F6C] py-4 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#ed315d] hover:shadow-xl"
        >
          CREATE ACCOUNT
        </button>

        {message && (
          <p role="status" className="rounded-lg bg-rose-50 p-3 text-xs leading-5 text-rose-700">
            {message}
          </p>
        )}
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-extrabold text-[#FF3F6C] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
