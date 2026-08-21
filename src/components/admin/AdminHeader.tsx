"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export interface AdminHeaderProps {
  userEmail: string;
}

export default function AdminHeader({ userEmail }: AdminHeaderProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  return (
    <header className="w-full bg-[#1E1C13] text-[#F6F1EC] border-b border-[#C0B6A8]/20 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left: Admin Control Panel Brand */}
        <div className="flex items-center gap-3">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#0A414B] border border-white/20 flex items-center justify-center font-serif text-xs font-bold text-white">
              MH
            </div>
            <div>
              <span className="font-serif text-sm font-bold tracking-wide text-white block">
                MAYBEL HUES
              </span>
              <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#C0B6A8] block">
                ADMIN CONTROL PANEL
              </span>
            </div>
          </Link>
        </div>

        {/* Right: Authenticated Admin Details & Sign Out */}
        <div className="flex items-center gap-4 text-xs">
          <span className="hidden sm:inline-block text-[#C0B6A8]">
            Logged in as <strong className="text-white">{userEmail}</strong>
          </span>
          <button
            onClick={handleSignOut}
            className="px-3.5 py-1.5 rounded-lg bg-red-600/90 text-white font-semibold hover:bg-red-700 transition-colors shadow-sm cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
