import React from "react";
import Link from "next/link";
import Logo from "@/components/common/Logo";

interface AuthLayoutProps {
  children: React.ReactNode;
  badgeText?: string;
  title: string;
  description: string;
  backToUrl?: string;
  backToLabel?: string;
}

export default function AuthLayout({
  children,
  badgeText,
  title,
  description,
  backToUrl = "/",
  backToLabel = "Back to Website",
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F6F1EC] text-[#1E1C13] font-sans antialiased selection:bg-[#0A414B] selection:text-white">
      {/* Top Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <Logo showSubtitle={false} />

        <Link
          href={backToUrl}
          className="group inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#436D6F] hover:text-[#0A414B] transition-colors"
        >
          <svg
            className="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
            />
          </svg>
          <span>{backToLabel}</span>
        </Link>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#C0B6A8]/60 p-8 sm:p-10 shadow-[0_12px_40px_-10px_rgba(30,28,19,0.06)] backdrop-blur-sm transition-all">
          {/* Header section inside card */}
          <div className="text-center mb-8">
            {badgeText && (
              <span className="inline-block text-[10px] font-semibold tracking-[0.2em] text-[#436D6F] uppercase mb-2">
                {badgeText}
              </span>
            )}
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#1E1C13]">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-[#1E1C13]/70 mt-2 max-w-xs mx-auto leading-relaxed">
              {description}
            </p>
          </div>

          {/* Form Body */}
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 text-center text-xs text-[#1E1C13]/50">
        <p>&copy; {new Date().getFullYear()} Maybel Hues. All rights reserved.</p>
      </footer>
    </div>
  );
}
