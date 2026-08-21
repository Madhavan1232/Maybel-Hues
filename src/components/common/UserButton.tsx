"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";

export interface AuthenticatedUser {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
  email: string;
  role: "CUSTOMER" | "ADMIN";
}

const SPRING = { type: "spring" as const, bounce: 0.15, visualDuration: 0.25 };

const contentAnimations = {
  initial: { opacity: 0, filter: "blur(8px)" },
  animate: { opacity: 1, filter: "blur(0px)", transition: { delay: 0.15 } },
  exit: { opacity: 0, filter: "blur(8px)" },
};

function getInitials(user: AuthenticatedUser): string {
  if (user.firstName && user.lastName) {
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  }
  if (user.name) {
    const parts = user.name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }
  return user.email.slice(0, 2).toUpperCase();
}

function getFullName(user: AuthenticatedUser): string {
  if (user.firstName || user.lastName) {
    return `${user.firstName || ""} ${user.lastName || ""}`.trim();
  }
  return user.name || user.email.split("@")[0];
}

function Avatar({ user, large = false }: { user: AuthenticatedUser; large?: boolean }) {
  const initials = getInitials(user);

  return (
    <motion.div
      layoutId="maybel-avatar"
      transition={SPRING}
      className={`flex items-center justify-center font-bold rounded-full text-white shadow-sm select-none ${
        large ? "w-11 h-11 text-sm bg-gradient-to-br from-[#0A414B] to-[#436D6F]" : "w-10 h-10 text-xs bg-[#0A414B]"
      }`}
    >
      {initials}
    </motion.div>
  );
}

function MenuContent({
  user,
  onManage,
  onSignOut,
}: {
  user: AuthenticatedUser;
  onManage: () => void;
  onSignOut: () => void;
}) {
  const fullName = getFullName(user);
  const isAdmin = user.role === "ADMIN";

  return (
    <motion.div
      layoutId="maybel-userbtn"
      style={{ borderRadius: 16 }}
      transition={SPRING}
      className="absolute right-0 top-0 z-50 w-64 p-1 rounded-2xl bg-white border border-[#C0B6A8]/80 shadow-[0_12px_32px_-8px_rgba(30,28,19,0.15)] text-[#1E1C13] overflow-hidden"
    >
      {/* Header Profile Section */}
      <div className="flex flex-col items-center gap-3 p-4 border-b border-[#C0B6A8]/30">
        <div style={{ alignSelf: "center" }}>
          <Avatar user={user} large />
        </div>
        <motion.div
          className="text-center w-full"
          initial={contentAnimations.initial}
          animate={contentAnimations.animate}
          exit={contentAnimations.exit}
        >
          <p className="font-semibold text-sm text-[#1E1C13] truncate max-w-[200px]">
            {fullName}
          </p>
          <p className="text-xs text-[#1E1C13]/70 truncate max-w-[200px] mt-0.5">
            {user.email}
          </p>
          {isAdmin && (
            <span className="inline-block mt-2 px-2.5 py-0.5 text-[9px] font-bold tracking-widest uppercase rounded-full bg-amber-100 text-amber-800 border border-amber-300">
              ADMIN
            </span>
          )}
        </motion.div>
      </div>

      {/* Menu Actions Section */}
      <motion.div
        className="p-1 space-y-0.5"
        initial={contentAnimations.initial}
        animate={contentAnimations.animate}
        exit={contentAnimations.exit}
      >
        {isAdmin && (
          <Link
            href="/admin/dashboard"
            onClick={onManage}
            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[#0A414B] rounded-lg hover:bg-[#F6F1EC] transition-colors"
          >
            <svg className="w-4 h-4 text-[#0A414B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            Admin Dashboard
          </Link>
        )}

        <button
          onClick={onManage}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#1E1C13] rounded-lg hover:bg-[#F6F1EC] transition-colors text-left cursor-pointer"
        >
          <svg className="w-4 h-4 text-[#436D6F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          Manage account
        </button>

        <button
          onClick={onSignOut}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors text-left cursor-pointer"
        >
          <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign out
        </button>
      </motion.div>
    </motion.div>
  );
}

export default function UserButton({
  user,
  onSignOut,
}: {
  user: AuthenticatedUser;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div className="relative w-10 h-10 z-50" ref={rootRef}>
      <AnimatePresence>
        {!open ? (
          <motion.button
            key="closed"
            layoutId="maybel-userbtn"
            style={{ borderRadius: 99 }}
            transition={SPRING}
            onClick={() => setOpen(true)}
            whileTap={{ scale: 0.95 }}
            className="absolute top-0 right-0 z-50 w-10 h-10 p-0 border border-[#C0B6A8] hover:border-[#0A414B] rounded-full overflow-hidden bg-white shadow-sm focus:outline-none cursor-pointer flex items-center justify-center"
            aria-label="Open account menu"
          >
            <Avatar user={user} />
          </motion.button>
        ) : (
          <MenuContent
            key="open"
            user={user}
            onManage={() => setOpen(false)}
            onSignOut={() => {
              setOpen(false);
              onSignOut();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
