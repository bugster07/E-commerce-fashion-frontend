
"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";

import AuthLayout from "../../components/AuthLayout";
import { apiRequest, saveAuthSession } from "../../lib/api";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Common redirect after successful login
  function redirectAfterLogin() {
    const redirect = searchParams.get("redirect") || "/";

    const safeRedirect =
      redirect.startsWith("/") && !redirect.startsWith("//")
        ? redirect
        : "/";

    router.replace(safeRedirect);
  }

  // Email and password login
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email")?.toString().trim();
    const password = formData.get("password")?.toString();

    if (!email || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const session = await apiRequest("accounts/login/", {
        method: "POST",
        body: { email, password },
      });

      saveAuthSession(session);
      redirectAfterLogin();
    } catch (error) {
      console.error("Login failed:", error);
      setMessage(error.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Google login
  async function handleGoogleSuccess(credentialResponse) {
    setMessage("");

    const idToken = credentialResponse?.credential;

    if (!idToken) {
      setMessage("Unable to get Google authentication token.");
      return;
    }

    try {
      setLoading(true);

      // Send Google ID token to the existing backend API
      const session = await apiRequest("accounts/google/", {
        method: "POST",
        body: {
          id_token: idToken,
        },
      });

      // Save session using your existing authentication utility
      saveAuthSession(session);

      redirectAfterLogin();
    } catch (error) {
      console.error("Google login failed:", error);
      setMessage(
        error.message || "Google sign-in failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      mode="login"
      title="Welcome back!"
      subtitle="Sign in to your Styla account and continue exploring your style."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* EMAIL */}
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

        {/* PASSWORD */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-bold text-[#282C3F]">
              Password
            </label>

            <Link
              href="/forgot-password"
              className="text-xs font-bold text-[#FF3F6C] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 pr-20 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#FF3F6C] focus:bg-white focus:ring-4 focus:ring-rose-100"
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500 hover:text-[#FF3F6C]"
            >
              {showPassword ? "HIDE" : "SHOW"}
            </button>
          </div>
        </div>

        {/* REMEMBER ME */}
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600">
          <input
            type="checkbox"
            name="remember"
            className="h-4 w-4 accent-[#FF3F6C]"
          />
          Remember me
        </label>

        {/* SIGN IN */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#FF3F6C] py-4 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#ed315d] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "PLEASE WAIT..." : "SIGN IN"}
        </button>
      </form>

      {/* DIVIDER */}
      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-gray-200" />

        <span className="text-xs font-semibold text-gray-400">
          OR CONTINUE WITH
        </span>

        <div className="h-px flex-1 bg-gray-200" />
      </div>

      {/* GOOGLE SIGN IN */}
      <div className="flex w-full justify-center">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => {
            setMessage("Google sign-in was unsuccessful. Please try again.");
          }}
          theme="outline"
          size="large"
          shape="rectangular"
          text="continue_with"
          width="350"
          logo_alignment="center"
        />
      </div>

      {loading && (
        <p className="mt-3 text-center text-xs text-gray-500">
          Signing you in...
        </p>
      )}

      {/* ERROR MESSAGE */}
      {message && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-rose-50 p-3 text-xs leading-5 text-rose-700"
        >
          {message}
        </p>
      )}

      {/* SIGNUP LINK */}
      <div className="my-7 flex items-center gap-4">
        <div className="h-px flex-1 bg-gray-200" />

        <span className="text-xs font-semibold text-gray-400">
          NEW TO STYLA?
        </span>

        <div className="h-px flex-1 bg-gray-200" />
      </div>

      <Link
        href="/signup"
        className="block w-full rounded-xl border border-[#FF3F6C] py-3.5 text-center text-sm font-extrabold text-[#FF3F6C] transition hover:bg-rose-50"
      >
        CREATE AN ACCOUNT
      </Link>
    </AuthLayout>
  );
}

// MAIN LOGIN PAGE
export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-sm font-semibold text-gray-500">
            Loading login page...
          </p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
