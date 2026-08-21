"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import Logo from "@/components/common/Logo";

const NAV_LINKS = [
  { label: "Home", href: "#hero" },
  { label: "Artwork", href: "#artwork" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

// How many pixels the user must scroll in a direction before we react.
// Prevents flickering from micro-movements / scroll-bounce.
const SCROLL_THRESHOLD = 6;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  // Track last scroll position and accumulated delta for threshold detection
  const lastScrollY = useRef(0);
  const accumulatedDelta = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;

      // ── Always show at the very top ──
      if (currentY <= 0) {
        setHidden(false);
        setScrolled(false);
        lastScrollY.current = currentY;
        accumulatedDelta.current = 0;
        return;
      }

      setScrolled(currentY > 30);

      // ── Accumulate directional delta to filter noise ──
      // If direction changed, reset accumulator
      if (
        (delta > 0 && accumulatedDelta.current < 0) ||
        (delta < 0 && accumulatedDelta.current > 0)
      ) {
        accumulatedDelta.current = 0;
      }
      accumulatedDelta.current += delta;

      // ── Apply hide / reveal once threshold is crossed ──
      if (accumulatedDelta.current > SCROLL_THRESHOLD) {
        setHidden(true);
        accumulatedDelta.current = 0;
        // Close mobile menu when hiding
        setMobileMenuOpen(false);
      } else if (accumulatedDelta.current < -SCROLL_THRESHOLD) {
        setHidden(false);
        accumulatedDelta.current = 0;
      }

      lastScrollY.current = currentY;

      // ── Section spy ──
      const sections = ["hero", "artwork", "about", "contact"];
      const scrollPosition = currentY + 200;
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      const targetId = href.replace("#", "");
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        const navHeight = 80;
        const targetPosition =
          targetElement.getBoundingClientRect().top +
          window.scrollY -
          navHeight;
        window.scrollTo({ top: targetPosition, behavior: "smooth" });
      }
      setMobileMenuOpen(false);
    }
  };

  // ── Motion values ──
  // When reduced-motion is on, snap instantly instead of sliding
  const yValue = hidden ? "-100%" : "0%";
  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 40, mass: 0.8 };

  return (
    <motion.header
      // Keep in DOM at all times — only transform changes
      animate={{ y: yValue }}
      transition={transition}
      // Keyboard / focus accessibility: even when visually hidden,
      // allow focused elements inside to reveal the navbar
      onFocus={() => setHidden(false)}
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,box-shadow,padding] duration-300 ${
        scrolled
          ? "bg-[#FAF8F5]/90 backdrop-blur-xl border-b border-[#D8CEBF]/50 shadow-[0_4px_20px_-4px_rgba(10,65,75,0.05)] py-3"
          : "bg-[#FAF8F5]/70 backdrop-blur-md py-4 sm:py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Logo size={42} />

        {/* Desktop Nav Items */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-9">
          {NAV_LINKS.map((link) => {
            const sectionId = link.href.replace("#", "");
            const isActive = activeSection === sectionId;
            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className={`relative py-1 text-xs font-medium tracking-[0.16em] uppercase transition-all duration-200 ${
                  isActive
                    ? "text-[#0A414B] font-semibold"
                    : "text-[#122023]/70 hover:text-[#0A414B]"
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.div
                    layoutId="active-nav-dot"
                    className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-[#0A414B] rounded-full"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* CTA Button & Mobile Toggle */}
        <div className="flex items-center gap-4">
          <Link
            href="#contact"
            onClick={(e) => handleNavClick(e, "#contact")}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-medium tracking-[0.14em] uppercase bg-[#0A414B] text-[#FAF8F5] hover:bg-[#072C33] rounded-full transition-all duration-200 shadow-xs hover:shadow-sm"
          >
            Enquire Now
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 text-[#122023] hover:text-[#0A414B] focus:outline-none"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M4 7h16M4 12h16M4 17h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-[#FAF8F5] border-b border-[#D8CEBF]/60 px-6 py-5 shadow-lg"
        >
          <nav aria-label="Mobile navigation">
            <div className="flex flex-col space-y-4">
              {NAV_LINKS.map((link) => {
                const sectionId = link.href.replace("#", "");
                const isActive = activeSection === sectionId;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className={`text-xs font-semibold tracking-[0.16em] uppercase py-1 ${
                      isActive ? "text-[#0A414B]" : "text-[#122023]/70"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="pt-2">
                <Link
                  href="#contact"
                  onClick={(e) => handleNavClick(e, "#contact")}
                  className="w-full inline-flex items-center justify-center px-5 py-2.5 text-xs font-medium tracking-[0.14em] uppercase bg-[#0A414B] text-[#FAF8F5] rounded-full text-center"
                >
                  Enquire Now
                </Link>
              </div>
            </div>
          </nav>
        </motion.div>
      )}
    </motion.header>
  );
}
