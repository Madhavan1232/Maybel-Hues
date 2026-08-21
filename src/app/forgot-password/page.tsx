"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCountdownError } from "@/hooks/useCountdownError";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [step, setStep] = useState<"request" | "reset">("request");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useCountdownError();
  const [infoMessage, setInfoMessage] = useState("");

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.message || "Failed to request verification code.", data.retryAfter);
        setIsLoading(false);
        return;
      }

      setStep("reset");
      setInfoMessage("If the email is registered, a 6-digit verification code has been sent.");
      setIsLoading(false);
    } catch {
      setErrorMessage("Network error. Please try again.");
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (newPassword.length < 8) {
      setErrorMessage("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp: otpCode,
          newPassword,
          confirmNewPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.message || "Password reset failed.");
        setIsLoading(false);
        return;
      }

      router.push("/login");
    } catch {
      setErrorMessage("Error resetting password. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[#F6F1EC] text-[#1E1C13]">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#C0B6A8]/60 p-8 sm:p-10 shadow-[0_10px_30px_-5px_rgba(30,28,19,0.08)]">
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
            ACCOUNT RECOVERY
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#1E1C13]">
            Forgot Password
          </h1>
          <p className="text-xs text-[#1E1C13]/70 mt-1">
            {step === "request"
              ? "Enter your email address to receive a password reset code"
              : "Enter the code sent to your email and choose a new password"}
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 text-center leading-relaxed">
            {errorMessage}
          </div>
        )}

        {infoMessage && (
          <div className="mb-4 p-3 rounded-lg bg-teal-50 border border-teal-200 text-xs font-medium text-[#0A414B] text-center leading-relaxed">
            {infoMessage}
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === "request" ? (
            <motion.form
              key="step-request"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleRequestOtp}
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
                  placeholder="customer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-lg bg-[#0A414B] text-white font-semibold text-xs hover:bg-[#08343C] transition-all disabled:opacity-60"
              >
                {isLoading ? "Sending Code..." : "Send Verification Code"}
              </button>

              <div className="text-center pt-2 text-xs text-[#1E1C13]/70">
                Remember your password?{" "}
                <Link href="/login" className="font-semibold text-[#0A414B] hover:underline">
                  Back to Login
                </Link>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="step-reset"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleResetPassword}
              className="space-y-4"
            >
              <div>
                <label htmlFor="otp" className="block text-xs font-semibold text-[#1E1C13] mb-1 text-center">
                  6-Digit Verification Code
                </label>
                <div className="flex justify-center">
                  <input
                    id="otp"
                    type="text"
                    maxLength={6}
                    required
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    className="w-40 text-center tracking-[0.5em] text-lg font-mono py-2 rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="newPassword" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                  New Password (min 8 chars)
                </label>
                <div className="relative">
                  <input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2.5 pr-10 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-[#436D6F] text-xs font-medium"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmNewPassword" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                  Confirm New Password
                </label>
                <input
                  id="confirmNewPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length !== 6}
                className="w-full py-3 rounded-lg bg-[#0A414B] text-white font-semibold text-xs hover:bg-[#08343C] transition-all disabled:opacity-60"
              >
                {isLoading ? "Resetting..." : "Reset Password & Log In"}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
