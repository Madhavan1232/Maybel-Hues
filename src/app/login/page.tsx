"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { OTPInput, ResendButton } from "@/components/common/AuthCardStack";
import { useCountdownError } from "@/hooks/useCountdownError";

export default function CustomerLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otpCode, setOtpCode] = useState("");
  const [isVerifyingAdmin, setIsVerifyingAdmin] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useCountdownError();
  const [infoMessage, setInfoMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.message || "Invalid email or password.", data.retryAfter);
        setIsLoading(false);
        return;
      }

      // If Server identifies ADMIN role requiring OTP verification
      if (data.requiresOtp && data.role === "ADMIN") {
        setIsVerifyingAdmin(true);
        setInfoMessage("Admin credentials recognized. Verification code sent to your email.");
        setIsLoading(false);
        return;
      }

      // CUSTOMER Login -> Redirect to Customer Home
      const targetUrl = data.redirectTo || "/";
      router.push(targetUrl);
      router.refresh();
    } catch {
      setErrorMessage("Network error. Please try again.");
      setIsLoading(false);
    }
  };

  const handleAdminVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setErrorMessage("Please enter all 6 digits of the code.");
      return;
    }

    setErrorMessage("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.message || "Invalid verification code.");
        setIsLoading(false);
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setErrorMessage("Verification error. Please try again.");
      setIsLoading(false);
    }
  };

  const handleResendAdminOtp = async () => {
    setErrorMessage("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.message || "Could not resend verification code.", data.retryAfter);
      } else {
        setInfoMessage("A new 6-digit verification code has been sent.");
        setOtpCode("");
      }
    } catch {
      setErrorMessage("Failed to resend verification code.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main suppressHydrationWarning className="min-h-screen flex justify-center items-start pt-[10vh] sm:pt-[14vh] pb-12 p-4 sm:p-6 bg-[#F6F1EC] text-[#1E1C13]">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#C0B6A8]/60 p-8 sm:p-10 shadow-[0_10px_30px_-5px_rgba(30,28,19,0.08)] box-border">
        {/* Header with Circular Logo */}
        <div className="flex flex-col items-center text-center mb-6">
          <Link href="/" className="mb-3 inline-block">
            <div className="w-16 h-16 rounded-full overflow-hidden border border-[#C0B6A8]/60 shadow-sm">
              <Image
                src="/logo.png"
                alt="Maybel Hues"
                width={64}
                height={64}
                priority
                className="w-full h-full object-cover scale-[1.02]"
              />
            </div>
          </Link>
          <span className="text-[10px] font-semibold tracking-[0.2em] text-[#436D6F] uppercase mb-1">
            {isVerifyingAdmin ? "ADMIN VERIFICATION" : "LOGIN PORTAL"}
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#1E1C13]">
            {isVerifyingAdmin ? "Verify Admin Account" : "Welcome Back"}
          </h1>
          <p className="text-xs text-[#1E1C13]/70 mt-1">
            {isVerifyingAdmin ? (
              <>
                Enter the code sent to <strong className="text-[#1E1C13]">{email}</strong>
              </>
            ) : (
              "Log in to view your orders, saved artworks, and account"
            )}
          </p>
        </div>

        {infoMessage && (
          <div className="mb-4 p-3 rounded-lg bg-teal-50 border border-teal-200 text-xs font-medium text-[#0A414B] text-center leading-relaxed">
            {infoMessage}
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 text-center leading-relaxed">
            {errorMessage}
          </div>
        )}

        <AnimatePresence mode="wait">
          {!isVerifyingAdmin ? (
            <motion.form
              key="login-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B] hover:border-[#436D6F] transition-colors box-border"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor="password" className="block text-xs font-semibold text-[#1E1C13]">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[11px] font-semibold text-[#436D6F] hover:text-[#0A414B] hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative w-full">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-10 px-3 pr-14 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B] hover:border-[#436D6F] transition-colors box-border"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#436D6F] hover:text-[#0A414B] text-xs font-semibold focus:outline-none transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-lg bg-[#0A414B] text-white font-semibold text-xs hover:bg-[#08343C] active:opacity-90 active:translate-y-0 transition-colors shadow-sm disabled:opacity-60 flex items-center justify-center box-border"
              >
                {isLoading ? "Logging in..." : "Login"}
              </button>

              <div className="text-center pt-2 text-xs text-[#1E1C13]/70">
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="font-semibold text-[#0A414B] hover:underline">
                  Create Account
                </Link>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="admin-otp-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onSubmit={handleAdminVerifyOtp}
              className="space-y-5"
            >
              <div className="flex justify-center">
                <OTPInput
                  autoFocus
                  length={6}
                  code={otpCode}
                  onChangeCode={setOtpCode}
                />
              </div>

              <div className="flex justify-center">
                <ResendButton
                  onResend={handleResendAdminOtp}
                  disabled={isLoading}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length !== 6}
                className="w-full h-11 rounded-lg bg-[#0A414B] text-white font-semibold text-xs hover:bg-[#08343C] active:opacity-90 active:translate-y-0 transition-colors shadow-sm disabled:opacity-60 flex items-center justify-center box-border"
              >
                {isLoading ? "Verifying..." : "Verify & Login to Dashboard"}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* OTP Input & Resend Button Styles */}
      <style>{`
        .otp { position: relative; width: min-content; cursor: text; }
        .otp__input {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          opacity: 0;
          cursor: text;
          border: none;
          background: transparent;
          z-index: 20;
        }
        .otp__slots { display: flex; pointer-events: none; }
        .otp__slot {
          --border-color: #C0B6A8;
          --ring: 0 0 0 0px rgba(10, 65, 75, 0);
          margin-inline-start: -1px;
          position: relative;
          display: flex;
          width: 2.5rem;
          height: 2.75rem;
          align-items: center;
          justify-content: center;
          background-color: #F6F1EC;
          font-size: 1rem;
          line-height: 1.25rem;
          font-weight: 600;
          color: #1E1C13;
          box-shadow: 0 0 0 1px var(--border-color), var(--ring);
          transition: all 0.2s ease;
        }
        .otp__slot[data-active="true"] {
          --border-color: #0A414B;
          --ring: 0 0 0 3px rgba(10, 65, 75, 0.15);
          background-color: #FFFFFF;
          z-index: 10;
        }
        .otp__slot:first-child {
          border-top-left-radius: 0.5rem;
          border-bottom-left-radius: 0.5rem;
          margin-inline-start: 0;
        }
        .otp__slot:last-child {
          border-top-right-radius: 0.5rem;
          border-bottom-right-radius: 0.5rem;
        }

        .resend {
          border: 0;
          background-color: transparent;
          display: block;
          color: #436D6F;
          font-size: 0.8125rem;
          line-height: 1rem;
          font-weight: 500;
          cursor: pointer;
          transition: opacity 0.2s ease;
        }
        .resend:hover:not(:disabled) { text-decoration: underline; }
        .resend:disabled { opacity: 0.5; cursor: not-allowed; text-decoration: none; }
      `}</style>
    </main>
  );
}
