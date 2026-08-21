"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useScroll, useMotionValueEvent } from "motion/react";
import Logo from "@/components/common/Logo";
import UserButton, { AuthenticatedUser } from "@/components/common/UserButton";
import { AnimatedBackground } from "@/components/core/animated-background";

export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Motion Scroll-Hide state
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    // Hide header when scrolling down past 150px; reveal header when scrolling up
    if (current > previous && current > 150) {
      setHidden(true);
    } else {
      setHidden(false);
    }
  });

  // Smooth Section Scroll Handler (Accounts for fixed navbar height offset)
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      const targetId = href.replace("#", "");
      if (!targetId) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
          const navbarHeight = 80; // 80px fixed header height (h-20)
          const elementRect = targetElement.getBoundingClientRect();
          const elementHeight = elementRect.height;
          const viewportHeight = window.innerHeight - navbarHeight;

          let offsetPosition: number;

          // If the section fits inside the remaining viewport height, center it vertically!
          if (elementHeight > 0 && elementHeight < viewportHeight) {
            const verticalMargin = (viewportHeight - elementHeight) / 2;
            offsetPosition = elementRect.top + window.scrollY - navbarHeight - verticalMargin;
          } else {
            offsetPosition = elementRect.top + window.scrollY - navbarHeight;
          }

          // Additional offset adjustment for Portfolio to scroll slightly further down into comfortable center
          if (targetId === "portfolio") {
            offsetPosition += 36;
          }

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth",
          });
        }
      }
      window.history.pushState(null, "", href);
    }
  };

  // Hydrate user session on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, []);

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      router.push("/login");
      router.refresh();
    } catch {
      setUser(null);
    }
  };

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Portfolio", href: "#portfolio" },
    { label: "Commissions", href: "#commissions" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#enquiry" },
  ];

  return (
    <motion.header
      animate={{
        y: hidden ? -140 : 0,
        opacity: hidden ? 0 : 1,
      }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed top-0 left-0 right-0 z-50 w-full bg-[#F6F1EC]/95 backdrop-blur-md border-b border-[#C0B6A8]/30 box-border"
    >
      <div className="w-full max-w-[90rem] mx-auto px-6 sm:px-10 md:px-12 h-20 flex items-center justify-between">
        {/* Left: Maybel Hues Brand Logo (Anchored Left) */}
        <div className="flex items-center flex-shrink-0">
          <Logo />
        </div>

        {/* Center: Sleek Single Traveling Underline Motion Navigation Tabs (Desktop) */}
        <nav className="hidden md:flex items-center">
          <AnimatedBackground
            defaultValue="Home"
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 35,
              mass: 0.8,
            }}
            enableHover
          >
            {navLinks.map((link) => (
              <Link
                key={link.label}
                data-id={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="px-3 py-1 text-xs font-medium tracking-[0.16em] uppercase text-[#1E1C13]/85 hover:text-[#0A414B] transition-colors inline-block font-sans"
              >
                {link.label}
              </Link>
            ))}
          </AnimatedBackground>
        </nav>

        {/* Right: Enquire Now CTA + UserButton / Login (Anchored Right) */}
        <div className="flex items-center gap-5 flex-shrink-0">
          <Link
            href="#enquiry"
            onClick={(e) => handleNavClick(e, "#enquiry")}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wider uppercase border border-[#0A414B] text-[#0A414B] hover:bg-[#0A414B] hover:text-white rounded-lg transition-all shadow-sm"
          >
            Enquire Now
          </Link>

          {!isLoading && (
            <div className="flex items-center h-10">
              {user ? (
                <UserButton user={user} onSignOut={handleSignOut} />
              ) : (
                <Link
                  href="/login"
                  className="text-xs font-semibold tracking-wider uppercase text-white bg-[#0A414B] hover:bg-[#08343C] px-4 py-2.5 rounded-lg transition-colors shadow-sm"
                >
                  Login
                </Link>
              )}
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-[#1E1C13] p-1 focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#F6F1EC] border-b border-[#C0B6A8]/40 px-6 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={(e) => {
                setMobileMenuOpen(false);
                handleNavClick(e, link.href);
              }}
              className="block text-xs font-semibold tracking-widest uppercase text-[#1E1C13] hover:text-[#0A414B] py-1.5"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="#enquiry"
            onClick={(e) => {
              setMobileMenuOpen(false);
              handleNavClick(e, "#enquiry");
            }}
            className="block text-center text-xs font-semibold tracking-wider uppercase border border-[#0A414B] text-[#0A414B] py-2 rounded-lg mt-2"
          >
            Enquire Now
          </Link>
        </div>
      )}
    </motion.header>
  );
}
