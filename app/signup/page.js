
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";

import AuthLayout from "../../components/AuthLayout";
import { apiRequest, saveAuthSession } from "../../lib/api";

export default function SignupPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [verificationEmail, setVerificationEmail] = useState("");
  const [verificationPending, setVerificationPending] = useState(false);
  const [verificationComplete, setVerificationComplete] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // NORMAL SIGNUP
  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const password = formData.get("password")?.toString();
    const confirmPassword = formData.get("confirmPassword")?.toString();

    if (password !== confirmPassword) {
      setMessage("Passwords do not match. Please check again.");
      return;
    }

    const fullName = formData.get("fullName")?.toString().trim() || "";
    const [firstName, ...lastName] = fullName.split(/\s+/);

    const email = formData.get("email")?.toString().trim() || "";

    setIsSubmitting(true);
    setMessage("");

    try {
      const result = await apiRequest("accounts/register/", {
        method: "POST",
        body: {
          first_name: firstName,
          last_name: lastName.join(" "),
          email,
          password,
          password2: confirmPassword,
        },
      });

      setVerificationEmail(email);
      setVerificationPending(true);

      setMessage(
        result.message || "Check your email for a verification code."
      );
    } catch (error) {
      console.error("Signup failed:", error);
      setMessage(error.message || "Unable to create your account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // GOOGLE SIGNUP
  async function handleGoogleSuccess(credentialResponse) {
    const idToken = credentialResponse?.credential;

    if (!idToken) {
      setMessage("Unable to receive Google authentication token.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const session = await apiRequest("accounts/google/", {
        method: "POST",
        body: {
          id_token: idToken,
        },
      });

      // Save authenticated session
      saveAuthSession(session);

      // Redirect after successful Google authentication
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Google signup failed:", error);

      setMessage(
        error.message || "Google sign-up failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // EMAIL VERIFICATION
  async function handleVerifyEmail(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const otp = formData.get("otp")?.toString().trim();

    if (!otp) {
      setMessage("Please enter the verification code.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const result = await apiRequest("accounts/verify-email/", {
        method: "POST",
        body: {
          email: verificationEmail,
          otp,
        },
      });

      setVerificationPending(false);
      setVerificationComplete(true);

      setMessage(
        result.message || "Your email is verified. You can now sign in."
      );
    } catch (error) {
      setMessage(error.message || "Unable to verify your email.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // RESEND VERIFICATION CODE
  async function resendVerification() {
    setIsSubmitting(true);
    setMessage("");

    try {
      const result = await apiRequest("accounts/resend-verification/", {
        method: "POST",
        body: {
          email: verificationEmail,
        },
      });

      setMessage(
        result.message || "A new verification code has been requested."
      );
    } catch (error) {
      setMessage(error.message || "Unable to resend the verification code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      mode="signup"
      title="Create your account"
      subtitle="Join Styla and discover fashion that matches your personality."
    >
      {/* VERIFICATION COMPLETE */}
      {verificationComplete ? (
        <div className="space-y-4">
          <p
            role="status"
            className="rounded-lg bg-green-50 p-3 text-sm leading-5 text-green-700"
          >
            {message}
          </p>

          <Link
            href="/login"
            className="block w-full rounded-xl border border-[#FF3F6C] py-3.5 text-center text-sm font-extrabold text-[#FF3F6C] transition hover:bg-rose-50"
          >
            CONTINUE TO SIGN IN
          </Link>
        </div>
      ) : verificationPending ? (
        /* EMAIL VERIFICATION */
        <form onSubmit={handleVerifyEmail} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-bold text-[#282C3F]">
              Email verification code
            </label>

            <input
              type="text"
              name="otp"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              placeholder="Enter the 6-digit code"
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#FF3F6C] focus:bg-white focus:ring-4 focus:ring-rose-100"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#FF3F6C] py-4 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#ed315d] hover:shadow-xl disabled:opacity-60"
          >
            {isSubmitting ? "VERIFYING..." : "VERIFY EMAIL"}
          </button>

          {message && (
            <p
              role="status"
              className="rounded-lg bg-rose-50 p-3 text-xs leading-5 text-rose-700"
            >
              {message}
            </p>
          )}

          <button
            type="button"
            onClick={resendVerification}
            disabled={isSubmitting}
            className="w-full text-sm font-bold text-[#FF3F6C] hover:underline disabled:opacity-60"
          >
            Resend verification code
          </button>
        </form>
      ) : (
        <>
          {/* NORMAL SIGNUP FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* FULL NAME */}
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

            {/* CONFIRM PASSWORD */}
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
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500 hover:text-[#FF3F6C]"
                >
                  {showConfirmPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {/* TERMS AND CONDITIONS */}
            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-gray-500">
              <input
                type="checkbox"
                required
                className="mt-1 h-4 w-4 shrink-0 accent-[#FF3F6C]"
              />

              <span>
                I agree to Styla&apos;s{" "}
                <Link
                  href="/terms"
                  className="font-bold text-[#FF3F6C] hover:underline"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="font-bold text-[#FF3F6C] hover:underline"
                >
                  Privacy Policy
                </Link>.
              </span>
            </label>

            {/* CREATE ACCOUNT */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#FF3F6C] py-4 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#ed315d] hover:shadow-xl disabled:opacity-60"
            >
              {isSubmitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
            </button>

            {message && (
              <p
                role="alert"
                className="rounded-lg bg-rose-50 p-3 text-xs leading-5 text-rose-700"
              >
                {message}
              </p>
            )}
          </form>

          {/* GOOGLE SIGNUP DIVIDER */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-200" />

            <span className="text-xs font-semibold text-gray-400">
              OR CONTINUE WITH
            </span>

            <div className="h-px flex-1 bg-gray-200" />
          </div>

          {/* GOOGLE SIGNUP */}
          <div className="flex w-full justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => {
                setMessage(
                  "Google sign-up was unsuccessful. Please try again."
                );
              }}
              theme="outline"
              size="large"
              shape="rectangular"
              text="signup_with"
              width="350"
              logo_alignment="center"
            />
          </div>

          {isSubmitting && (
            <p className="mt-3 text-center text-xs text-gray-500">
              Please wait...
            </p>
          )}

          {/* LOGIN LINK */}
          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-extrabold text-[#FF3F6C] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
