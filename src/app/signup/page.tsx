"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { OTPInput, ResendButton } from "@/components/common/AuthCardStack";
import { useCountdownError } from "@/hooks/useCountdownError";

export default function CustomerSignupPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [otpCode, setOtpCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useCountdownError();
  const [infoMessage, setInfoMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    if (formData.password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.message || "Signup failed. Please try again.", data.retryAfter);
        setIsLoading(false);
        return;
      }

      setIsVerifying(true);
      setInfoMessage("Verification code has been sent to your email.");
      setIsLoading(false);
    } catch {
      setErrorMessage("Network error. Please check your connection.");
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setErrorMessage("Please enter all 6 digits of the verification code.");
      return;
    }

    setErrorMessage("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, otp: otpCode }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.message || "Invalid verification code.");
        setIsLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setErrorMessage("Verification error. Please try again.");
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setErrorMessage("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email }),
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
    <main suppressHydrationWarning className="min-h-screen flex justify-center items-start pt-[8vh] sm:pt-[12vh] pb-12 p-4 sm:p-6 bg-[#F6F1EC] text-[#1E1C13]">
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
            {isVerifying ? "VERIFICATION CODE" : "CUSTOMER SIGNUP"}
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#1E1C13]">
            {isVerifying ? "Verify your account" : "Create Account"}
          </h1>
          <p className="text-xs text-[#1E1C13]/70 mt-1">
            {isVerifying ? (
              <>
                Enter the 6-digit code sent to{" "}
                <strong className="text-[#1E1C13]">{formData.email}</strong>
              </>
            ) : (
              "Join Maybel Hues to request bespoke artworks and commissions"
            )}
          </p>
        </div>

        {/* Global Feedback Alert Messages */}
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

        {/* Clean Single-Card Transition */}
        <AnimatePresence mode="wait">
          {!isVerifying ? (
            <motion.form
              key="signup-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onSubmit={handleSignupSubmit}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="firstName" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                    First Name
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    required
                    placeholder="Jane"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full h-10 px-3 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B] hover:border-[#436D6F] transition-colors box-border"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                    Last Name
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    required
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full h-10 px-3 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B] hover:border-[#436D6F] transition-colors box-border"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="jane.doe@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full h-10 px-3 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B] hover:border-[#436D6F] transition-colors box-border"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                  Password (min 8 characters)
                </label>
                <div className="relative w-full">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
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

              <div>
                <label htmlFor="confirmPassword" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                  Confirm Password
                </label>
                <div className="relative w-full">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full h-10 px-3 pr-14 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B] hover:border-[#436D6F] transition-colors box-border"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#436D6F] hover:text-[#0A414B] text-xs font-semibold focus:outline-none transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-lg bg-[#0A414B] text-white font-semibold text-xs hover:bg-[#08343C] active:opacity-90 active:translate-y-0 transition-colors shadow-sm disabled:opacity-60 flex items-center justify-center box-border"
              >
                {isLoading ? "Sending Code..." : "Create Account & Verify Email"}
              </button>

              <div className="text-center pt-2 text-xs text-[#1E1C13]/70">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-[#0A414B] hover:underline">
                  Log in
                </Link>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="otp-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onSubmit={handleVerifyOtp}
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
                  onResend={handleResendOtp}
                  disabled={isLoading}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length !== 6}
                className="w-full h-11 rounded-lg bg-[#0A414B] text-white font-semibold text-xs hover:bg-[#08343C] active:opacity-90 active:translate-y-0 transition-colors shadow-sm disabled:opacity-60 flex items-center justify-center box-border"
              >
                {isLoading ? "Verifying..." : "Verify & Complete Signup"}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Shared OTP Input Slot & Resend Button Styling */}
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
