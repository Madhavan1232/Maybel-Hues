"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCountdownError } from "@/hooks/useCountdownError";

const SIGN_IN_VARIANTS = {
  default: { opacity: 1, scale: 1, y: 0, x: "-50%" },
  verifying: { opacity: 0.6, scale: 0.95, y: -10, x: "-50%" },
};

const VERIFY_VARIANTS = {
  default: { opacity: 0, y: 100, x: "-50%" },
  verifying: { opacity: 1, y: 0, x: "-50%" },
};

/* 6-digit OTP input with transparent captured keystrokes over slot row */
export function OTPInput({
  length = 6,
  autoFocus,
  code,
  onChangeCode,
}: {
  length?: number;
  autoFocus?: boolean;
  code: string;
  onChangeCode: (val: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const activeIndex = Math.min(code.length, length - 1);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (code.length > 0) {
        onChangeCode(code.slice(0, -1));
      }
    }
  };

  return (
    <div className="otp" onClick={() => inputRef.current?.focus()}>
      <input
        ref={inputRef}
        className="otp__input"
        value={code}
        onChange={(e) => onChangeCode(e.target.value.replace(/\D/g, "").slice(0, length))}
        onKeyDown={handleKeyDown}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="Verification code"
        autoFocus={autoFocus}
      />
      <div className="otp__slots" aria-hidden="true">
        {Array.from({ length }).map((_, i) => (
          <div key={i} className="otp__slot" data-active={i === activeIndex}>
            {code[i] ?? ""}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResendButton({
  onResend,
  disabled: externalDisabled,
  ...props
}: {
  onResend: () => void;
  disabled?: boolean;
} & React.ComponentProps<"button">) {
  // Server & Client enforced 60-second cooldown
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    const id = setInterval(
      () => setCountdown((prev) => (prev <= 0 ? prev : prev - 1)),
      1000
    );
    return () => clearInterval(id);
  }, []);

  const handleResendClick = () => {
    if (countdown <= 0 && !externalDisabled) {
      onResend();
      setCountdown(60);
    }
  };

  return (
    <button
      {...props}
      type="button"
      className="resend"
      onClick={handleResendClick}
      disabled={countdown > 0 || externalDisabled}
    >
      Didn&apos;t receive a code? Resend {countdown > 0 ? `(${countdown}s)` : ""}
    </button>
  );
}

interface AuthCardStackProps {
  badgeText?: string;
  title?: string;
  description?: string;
  placeholderEmail?: string;
  buttonLabel?: string;
  isAdmin?: boolean;
}

export default function AuthCardStack({
  badgeText = "Bespoke Art & Timeless Luxury",
  title = "Welcome to Maybel Hues",
  description = "Enter your email address to continue",
  placeholderEmail = "your.email@example.com",
  buttonLabel = "Continue to Login",
  isAdmin = false,
}: AuthCardStackProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useCountdownError();
  const [infoMessage, setInfoMessage] = useState("");

  // Request OTP from server
  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setErrorMessage("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const endpoint = isAdmin ? "/api/admin/auth/request-otp" : "/api/auth/request-otp";
      const response = await fetch(endpoint, {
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

      setIsVerifying(true);
      setInfoMessage("Verification code has been sent to your email.");
      setIsLoading(false);
    } catch {
      setErrorMessage("Network error. Please check your connection and try again.");
      setIsLoading(false);
    }
  };

  // Verify OTP on server
  const handleSubmitVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setErrorMessage("Please enter all 6 digits of the verification code.");
      return;
    }

    setErrorMessage("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const endpoint = isAdmin ? "/api/admin/auth/verify-otp" : "/api/auth/verify-otp";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.message || "Invalid code. Please try again.");
        setIsLoading(false);
        return;
      }

      // Successful verification & session creation
      setIsLoading(false);
      if (isAdmin) {
        router.push("/admin/dashboard");
      } else {
        router.push("/");
      }
    } catch {
      setErrorMessage("Verification error. Please try again.");
      setIsLoading(false);
    }
  };

  // Resend OTP trigger
  const handleResendOtp = async () => {
    setErrorMessage("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, isAdminRequest: isAdmin }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.message || "Could not resend verification code.", data.retryAfter);
      } else {
        setInfoMessage("A new 6-digit verification code has been sent.");
        setOtpCode("");
      }
    } catch {
      setErrorMessage("Failed to resend code.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setIsVerifying(false);
    setEmail("");
    setOtpCode("");
    setErrorMessage("");
    setInfoMessage("");
  };

  return (
    <MotionConfig transition={{ type: "spring", bounce: 0.3, visualDuration: 0.4 }}>
      <motion.div className="clerk-stage" animate={isVerifying ? "verifying" : "default"}>
        <div className="auth__root">
          <div className="auth__card-container">
            {/* Step 1 Card: Email Input */}
            <motion.div
              variants={SIGN_IN_VARIANTS}
              initial="default"
              className="auth__card"
            >
              <div className="flex justify-center mb-3">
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
              </div>
              <div className="mb-1.5 text-center text-xs font-semibold tracking-widest text-[#436D6F] uppercase">
                {badgeText}
              </div>
              <h3 className="auth__card-title">{title}</h3>
              <p className="auth__card-description">{description}</p>

              {errorMessage && !isVerifying && (
                <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 leading-relaxed text-center">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmitEmail}>
                <div className="auth__field">
                  <label htmlFor="email">Email Address</label>
                  <input
                    required
                    placeholder={placeholderEmail}
                    type="email"
                    name="email"
                    id="email"
                    onChange={(e) => setEmail(e.target.value)}
                    value={email}
                    disabled={isLoading}
                  />
                </div>
                <button
                  className="btn btn--primary"
                  style={{ marginTop: "1.5rem" }}
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? "Sending Code..." : buttonLabel}
                </button>
              </form>
            </motion.div>

            {/* Step 2 Card: OTP Verification */}
            <AnimatePresence mode="popLayout">
              {isVerifying && (
                <motion.div
                  className="auth__card auth__card--overlay"
                  variants={VERIFY_VARIANTS}
                  initial="default"
                  animate="verifying"
                  exit="default"
                >
                  <div className="flex justify-center mb-3">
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
                  </div>
                  <div className="mb-1.5 text-center text-xs font-semibold tracking-widest text-[#436D6F] uppercase">
                    Verification Code
                  </div>
                  <h3 className="auth__card-title">Verify your account</h3>
                  <p className="auth__card-description">
                    Enter the code sent to <strong className="text-[#1E1C13]">{email}</strong>
                  </p>

                  {infoMessage && (
                    <div className="mt-3 p-2.5 rounded-lg bg-teal-50 border border-teal-200 text-xs font-medium text-[#0A414B] text-center">
                      {infoMessage}
                    </div>
                  )}

                  {errorMessage && (
                    <div className="mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 leading-relaxed text-center">
                      {errorMessage}
                    </div>
                  )}

                  <form onSubmit={handleSubmitVerify}>
                    <div
                      className="auth__field"
                      style={{ width: "min-content", marginInline: "auto" }}
                    >
                      <OTPInput
                        autoFocus
                        length={6}
                        code={otpCode}
                        onChangeCode={setOtpCode}
                      />
                    </div>
                    <ResendButton
                      onResend={handleResendOtp}
                      disabled={isLoading}
                      style={{ marginInline: "auto", marginTop: "0.75rem" }}
                    />
                    <button
                      className="btn btn--primary"
                      style={{ marginTop: "1.5rem" }}
                      type="submit"
                      disabled={isLoading || otpCode.length !== 6}
                    >
                      {isLoading ? "Verifying..." : "Verify & Login"}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <style>{`
          .clerk-stage {
            --surface: #FFFFFF;
            color-scheme: light;
            position: relative;
            align-self: stretch;
            flex: 1 1 auto;
            width: 100%;
            min-height: 100vh;
            overflow: auto;
            background: #F6F1EC;
            color: #1E1C13;
            font-family: inherit;
          }
          .clerk-stage, .clerk-stage * { box-sizing: border-box; }

          .auth__root {
            display: grid;
            justify-content: center;
            align-items: flex-start;
            min-height: 100vh;
            padding: clamp(3rem, 16vh, 7rem) 1rem 2rem;
          }
          .auth__card-container {
            position: relative;
            grid-column: 1;
            grid-row: 1;
          }
          .auth__card {
            position: absolute;
            left: 50%;
            width: 25rem;
            max-width: calc(100vw - 2rem);
            transform: translateX(-50%);
            padding: 2.5rem 2rem;
            background-color: var(--surface);
            border-radius: 1.5rem;
            transform-origin: top center;
            box-shadow:
              0 10px 30px -5px rgba(30, 28, 19, 0.08),
              0 0 0 1px #C0B6A8;
          }
          .auth__card--overlay { z-index: 10; }
          .auth__card button { width: 100%; }
          .auth__card form { margin-top: 1.5rem; }

          .auth__card-title {
            text-align: center;
            font-size: 1.25rem;
            line-height: 1.75rem;
            font-weight: 600;
            color: #1E1C13;
            letter-spacing: -0.02em;
          }
          .auth__card-description {
            text-align: center;
            font-size: 0.875rem;
            line-height: 1.25rem;
            color: #1E1C13;
            opacity: 0.75;
            margin-top: 0.25rem;
          }

          .auth__field {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }
          .auth__field label {
            font-size: 0.8125rem;
            line-height: 1rem;
            font-weight: 600;
            color: #1E1C13;
          }
          .auth__field input {
            --border-color: #C0B6A8;
            --ring: 0 0 0 0px rgba(10, 65, 75, 0);
            width: 100%;
            border-radius: 0.5rem;
            background-color: #F6F1EC;
            padding: 0.625rem 0.875rem;
            font-size: 0.875rem;
            line-height: 1.25rem;
            color: #1E1C13;
            border: none;
            outline: none;
            box-shadow: 0 0 0 1px var(--border-color), var(--ring);
            transition: all 0.2s ease;
          }
          .auth__field input::placeholder { color: rgba(30, 28, 19, 0.45); }
          .auth__field input:hover { --border-color: #436D6F; }
          .auth__field input:focus-visible {
            --border-color: #0A414B;
            --ring: 0 0 0 3px rgba(10, 65, 75, 0.15);
          }

          .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            position: relative;
            height: 2.5rem;
            border: 0;
            padding: 0 1rem;
            background-color: transparent;
            color: #1E1C13;
            border-radius: 0.5rem;
            overflow: hidden;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
          }
          .btn:disabled {
            opacity: 0.55;
            cursor: not-allowed;
          }
          .btn--secondary {
            background-color: #F6F1EC;
            color: #1E1C13;
            box-shadow: 0 0 0 1px #C0B6A8;
          }
          .btn--secondary:hover:not(:disabled) {
            background-color: #EAE4DC;
          }
          .btn--primary {
            background-color: #0A414B;
            color: #FFFFFF;
            box-shadow: 0 2px 4px rgba(10, 65, 75, 0.2), 0 0 0 1px #0A414B;
          }
          .btn--primary:hover:not(:disabled) {
            background-color: #08343C;
          }
          .btn--primary:active:not(:disabled) {
            opacity: 0.92;
          }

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
      </motion.div>
    </MotionConfig>
  );
}
