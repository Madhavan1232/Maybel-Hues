"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import Header from "@/components/common/Header";
import Logo from "@/components/common/Logo";
import AppleArtworkCarousel from "@/components/portfolio/AppleArtworkCarousel";

// Editorial Luxury Motion Curve
const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

// Portfolio Preview Data
const PORTFOLIO_PREVIEW_ITEMS = [
  {
    id: 1,
    title: "Golden Hour Horizon",
    category: "Landscapes",
    medium: "Oil & 24K Gold Leaf on Linen",
    dimensions: "48 × 60 inches",
    image: "/golden-horizon.svg",
    tag: "Featured Commission",
  },
  {
    id: 2,
    title: "Emerald Nocturne",
    category: "Nature",
    medium: "Textured Oil & Pigments",
    dimensions: "36 × 48 inches",
    image: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1000&q=80",
    tag: "Original Piece",
  },
  {
    id: 3,
    title: "Sanctuary in Sepia",
    category: "Interiors",
    medium: "Mixed Media & Acrylic",
    dimensions: "40 × 40 inches",
    image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80",
    tag: "Private Residence",
  },
  {
    id: 4,
    title: "Venetian Reflection",
    category: "Cityscapes",
    medium: "Oil on Fine Canvas",
    dimensions: "30 × 40 inches",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=80",
    tag: "Commissioned",
  },
];

export default function HomePage() {
  // Enquiry Form State
  const [enquiryForm, setEnquiryForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    message: "",
  });
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  const handleEnquiryChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setEnquiryForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingEnquiry(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiryForm),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setEnquirySuccess(true);
        setEnquiryForm({ name: "", email: "", phone: "", city: "", message: "" });
      }
    } catch (err) {
      console.error("Enquiry submission error:", err);
    } finally {
      setIsSubmittingEnquiry(false);
    }
  };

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

  return (
    <div suppressHydrationWarning className="min-h-screen bg-[#F6F1EC] text-[#1E1C13] flex flex-col font-sans selection:bg-[#0A414B] selection:text-white overflow-x-hidden">
      {/* Top Header Navigation */}
      <Header />

      <main className="flex-1">
        {/* ================================================================= */}
        {/* 1. HERO SECTION (Staggered Entrance Animation on Page Load) */}
        {/* ================================================================= */}
        <section className="relative max-w-7xl mx-auto px-6 pt-24 pb-20 md:pt-32 md:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE_LUXURY }}
              className="inline-block text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] text-[#436D6F] uppercase font-sans"
            >
              Maybel Hues Fine Art Studio
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: EASE_LUXURY }}
              className="font-sans text-[clamp(36px,5vw,68px)] font-extrabold leading-[1.02] text-[#1E1C13] tracking-[-0.03em] max-w-[660px]"
            >
              Art that reflects <br />
              <span className="font-normal text-[#0A414B] tracking-[-0.02em]">
                your story.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: EASE_LUXURY }}
              className="font-sans text-sm sm:text-base text-[#1E1C13]/75 max-w-[500px] leading-[1.6] font-normal"
            >
              Handcrafted bespoke oil paintings and timeless fine art commissions, thoughtfully tailored to evoke emotion and complement your interior sanctuary.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4, ease: EASE_LUXURY }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Link
                href="#enquiry"
                onClick={(e) => handleNavClick(e, "#enquiry")}
                className="px-6 py-3.5 rounded-lg bg-[#0A414B] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#08343C] transition-all shadow-md hover:shadow-lg active:scale-98 font-sans"
              >
                Commission Yours
              </Link>
              <Link
                href="#portfolio"
                onClick={(e) => handleNavClick(e, "#portfolio")}
                className="px-6 py-3.5 rounded-lg border border-[#C0B6A8] text-[#1E1C13] text-xs font-semibold uppercase tracking-wider hover:bg-[#EAE4DC] hover:border-[#0A414B] transition-all font-sans"
              >
                View Portfolio
              </Link>
            </motion.div>
          </div>

          {/* Right Visually Dominant Framed Artwork Display */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.5, ease: EASE_LUXURY }}
              className="relative group w-full max-w-md md:max-w-lg"
            >
              {/* Decorative Frame Surround */}
              <div className="p-4 sm:p-5 bg-white rounded-2xl border border-[#C0B6A8]/70 shadow-[0_20px_50px_-15px_rgba(30,28,19,0.12)]">
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#EAE4DC]">
                  <img
                    src="/hero-art.svg"
                    alt="Featured Bespoke Artwork"
                    onError={(e) => {
                      e.currentTarget.src = "/hero-art.svg";
                    }}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E1C13]/50 via-transparent to-transparent opacity-60" />
                  <div className="absolute bottom-3 left-3 right-3 text-white p-2">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-[#EAE4DC] block">
                      Original Commission
                    </span>
                    <p className="font-serif text-sm font-semibold">
                      Whispers of Dawn — 48 × 60 in
                    </p>
                  </div>
                </div>
              </div>

              {/* Decorative Accent Seal */}
              <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-[#0A414B] text-white flex items-center justify-center p-2 shadow-lg border-2 border-[#F6F1EC]">
                <div className="w-full h-full rounded-full border border-white/40 flex items-center justify-center">
                  <span className="text-[9px] font-serif font-bold uppercase tracking-wider text-center leading-tight">
                    Maybel<br />Hues
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. SERVICE HIGHLIGHTS ROW (Scroll Reveal + Stagger) */}
        {/* ================================================================= */}
        <section className="bg-[#EAE4DC]/60 border-y border-[#C0B6A8]/40 py-10">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, ease: EASE_LUXURY }}
            className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[
              {
                icon: "M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z",
                title: "Bespoke Artwork",
                desc: "Custom tailored to your space",
              },
              {
                icon: "M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z",
                title: "Premium Quality",
                desc: "Archival oils & 24k gold leaf",
              },
              {
                icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
                title: "Artist-Led Process",
                desc: "Direct palette & draft review",
              },
              {
                icon: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2h1.5a2.5 2.5 0 002.5-2.5V11.414m-3.414-7.414a2 2 0 012.828 0L20.5 6M9 16.5A1.5 1.5 0 0010.5 18h1a1.5 1.5 0 001.5-1.5v-1",
                title: "Worldwide Delivery",
                desc: "Crated & insured shipping",
              },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: EASE_LUXURY }}
                className="flex items-center gap-3.5"
              >
                <div className="w-10 h-10 rounded-full bg-[#0A414B]/10 text-[#0A414B] flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E1C13]">{item.title}</h4>
                  <p className="text-[11px] text-[#1E1C13]/70">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ================================================================= */}
        {/* 3. PORTFOLIO PREVIEW SECTION (Scroll Reveal & Card Stagger) */}
        {/* ================================================================= */}
        <section id="portfolio" className="scroll-mt-20 max-w-7xl mx-auto px-6 pt-6 pb-16 md:pt-8 md:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.8, ease: EASE_LUXURY }}
            className="flex flex-col items-center text-center mb-3"
          >
            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] text-[#436D6F] uppercase mb-1 font-sans">
              Curated Masterpieces
            </span>
            <h2 className="font-sans text-[clamp(26px,3.6vw,44px)] font-bold text-[#1E1C13] tracking-[-0.03em] leading-[1.08]">
              Featured artwork. <span className="font-normal text-[#1E1C13]/70">Explore the collection.</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#1E1C13]/75 mt-1.5 max-w-md font-sans leading-relaxed tracking-[-0.01em]">
              Discover selected original paintings and bespoke private commissions created for luxury residences.
            </p>
          </motion.div>

          {/* Apple Store-Style Infinite Horizontal Artwork Carousel */}
          <div className="w-full overflow-hidden">
            <AppleArtworkCarousel items={PORTFOLIO_PREVIEW_ITEMS} />
          </div>

          {/* Button Below: View Full Portfolio */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3, ease: EASE_LUXURY }}
            className="text-center mt-12"
          >
            <Link
              href="#portfolio"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-white border border-[#C0B6A8] text-[#1E1C13] text-xs font-semibold uppercase tracking-wider hover:border-[#0A414B] hover:bg-[#EAE4DC] transition-all shadow-sm"
            >
              <span>View Full Portfolio</span>
              <svg className="w-4 h-4 text-[#0A414B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </motion.div>
        </section>

        {/* ================================================================= */}
        {/* 4. ABOUT & PROCESS SECTION (Scroll Reveal) */}
        {/* ================================================================= */}
        <section id="about" className="scroll-mt-24 bg-white border-y border-[#C0B6A8]/40 py-20 md:py-28 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: EASE_LUXURY }}
            className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
          >
            <div className="lg:col-span-6 relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2, ease: EASE_LUXURY }}
                className="p-3 bg-[#F6F1EC] rounded-2xl border border-[#C0B6A8]/60 shadow-md"
              >
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80"
                    alt="Maybel Hues Studio Practice"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80";
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] text-[#436D6F] uppercase font-sans">
                The Artistry Behind Maybel Hues
              </span>
              <h2 className="font-sans text-[clamp(26px,3.6vw,44px)] font-bold text-[#1E1C13] tracking-[-0.03em] leading-[1.08]">
                Crafted with intention, <br />
                <span className="font-normal text-[#0A414B]">layered with depth.</span>
              </h2>
              <p className="text-xs sm:text-[15px] text-[#1E1C13]/75 leading-[1.6] tracking-[-0.01em] font-sans">
                At Maybel Hues, every artwork is built upon layers of fine oil pigment, metallic leaf, and tactile texture. We collaborate closely with interior designers, collectors, and homeowners to craft bespoke statement art pieces that transform empty walls into emotional anchors.
              </p>

              <div id="commissions" className="scroll-mt-24 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#C0B6A8]/40">
                {[
                  { step: "01. Vision", desc: "Initial palette, dimensions & space analysis." },
                  { step: "02. Draft", desc: "Composition preview & sample swatch review." },
                  { step: "03. Unveil", desc: "Final varnish, crating & global installation." },
                ].map((item, idx) => (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 + idx * 0.1, ease: EASE_LUXURY }}
                    className="space-y-1"
                  >
                    <span className="text-[11px] font-semibold text-[#0A414B] tracking-[0.12em] uppercase font-sans">{item.step}</span>
                    <p className="text-xs text-[#1E1C13]/70 font-sans leading-relaxed">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        {/* ================================================================= */}
        {/* 5. COMMISSION / ENQUIRY BANNER & FORM (Scroll Reveal & Depth Glow) */}
        {/* ================================================================= */}
        <section id="enquiry" className="scroll-mt-20 max-w-7xl mx-auto px-6 py-8 md:py-12">
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, ease: EASE_LUXURY }}
            className="bg-gradient-to-br from-[#0A414B] to-[#08343C] text-white rounded-3xl p-8 sm:p-12 md:p-16 shadow-2xl relative overflow-hidden"
          >
            {/* Soft Ambient Floating Glow Accent */}
            <motion.div
              animate={{ y: [0, -15, 0], opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#436D6F]/30 blur-3xl pointer-events-none"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start relative z-10">
              <div className="lg:col-span-5 space-y-6">
                <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] text-[#C0B6A8] uppercase font-sans">
                  Bespoke Commissions
                </span>
                <h2 className="font-sans text-[clamp(26px,3.6vw,44px)] font-bold text-white tracking-[-0.03em] leading-[1.08]">
                  Let’s create something <br />
                  <span className="font-normal text-[#EAE4DC]">timeless together.</span>
                </h2>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-md">
                  Whether you have an exact dimension in mind or require custom color matching for your space, we welcome your inquiry. Tell us about your project vision.
                </p>

                <div className="space-y-3 pt-4 border-t border-white/10 text-xs text-white/70">
                  <p className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#C0B6A8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 002-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span>hello@maybelhues.com</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#C0B6A8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Maybel Hues Studio — By Appointment</span>
                  </p>
                </div>
              </div>

              {/* Simple Enquiry Form */}
              <div className="lg:col-span-7 bg-white text-[#1E1C13] rounded-2xl p-6 sm:p-8 shadow-lg">
                {enquirySuccess ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="py-12 text-center space-y-4"
                  >
                    <div className="w-14 h-14 rounded-full bg-teal-50 text-[#0A414B] border border-teal-200 flex items-center justify-center mx-auto">
                      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-[#1E1C13]">
                      Enquiry Received
                    </h3>
                    <p className="text-xs text-[#1E1C13]/70 max-w-sm mx-auto leading-relaxed">
                      Thank you for sharing your vision. Our studio team will review your inquiry and reach out within 24 hours.
                    </p>
                    <button
                      onClick={() => setEnquirySuccess(false)}
                      className="px-6 py-2.5 rounded-lg bg-[#0A414B] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#08343C]"
                    >
                      Send Another Enquiry
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="space-y-4">
                    <h3 className="font-serif text-xl font-bold text-[#1E1C13] mb-4">
                      Share Your Artwork Vision
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="name" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                          Full Name *
                        </label>
                        <input
                          id="name"
                          name="name"
                          type="text"
                          required
                          placeholder="Eleanor Vance"
                          value={enquiryForm.name}
                          onChange={handleEnquiryChange}
                          className="w-full h-10 px-3 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B]"
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                          Email Address *
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          placeholder="eleanor@example.com"
                          value={enquiryForm.email}
                          onChange={handleEnquiryChange}
                          className="w-full h-10 px-3 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="phone" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                          Phone Number
                        </label>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          placeholder="+1 (555) 000-0000"
                          value={enquiryForm.phone}
                          onChange={handleEnquiryChange}
                          className="w-full h-10 px-3 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B]"
                        />
                      </div>
                      <div>
                        <label htmlFor="city" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                          City / Country
                        </label>
                        <input
                          id="city"
                          name="city"
                          type="text"
                          placeholder="New York, USA"
                          value={enquiryForm.city}
                          onChange={handleEnquiryChange}
                          className="w-full h-10 px-3 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-xs font-semibold text-[#1E1C13] mb-1">
                        Artwork Details & Vision *
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={4}
                        required
                        placeholder="Tell us about desired dimensions, room color scheme, or artwork style..."
                        value={enquiryForm.message}
                        onChange={handleEnquiryChange}
                        className="w-full p-3 text-xs rounded-lg bg-[#F6F1EC] border border-[#C0B6A8] text-[#1E1C13] focus:outline-none focus:border-[#0A414B]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingEnquiry}
                      className="w-full h-11 rounded-lg bg-[#0A414B] text-white font-semibold text-xs uppercase tracking-wider hover:bg-[#08343C] transition-colors shadow-sm disabled:opacity-60 flex items-center justify-center"
                    >
                      {isSubmittingEnquiry ? "Submitting Enquiry..." : "Send Enquiry"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* ================================================================= */}
      {/* 6. FOOTER */}
      {/* ================================================================= */}
      <footer className="bg-[#1E1C13] text-[#F6F1EC] pt-16 pb-12 border-t border-[#C0B6A8]/20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <Logo />
            <p className="text-xs text-[#F6F1EC]/70 leading-relaxed max-w-sm mt-3">
              Maybel Hues is an editorial fine art studio dedicated to original paintings, textured oils, and bespoke private art commissions.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold tracking-[0.2em] text-[#C0B6A8] uppercase">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs text-[#F6F1EC]/80 font-medium">
              <li>
                <Link href="#portfolio" className="hover:text-white transition-colors">
                  Portfolio Preview
                </Link>
              </li>
              <li>
                <Link href="#commissions" className="hover:text-[#F6F1EC] transition-colors">
                  Bespoke Commissions
                </Link>
              </li>
              <li>
                <Link href="#about" className="hover:text-white transition-colors">
                  About Studio
                </Link>
              </li>
              <li>
                <Link href="#enquiry" className="hover:text-white transition-colors">
                  Contact & Enquiries
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Account Login
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold tracking-[0.2em] text-[#C0B6A8] uppercase">
              Studio & Contact
            </h4>
            <p className="text-xs text-[#F6F1EC]/80 leading-relaxed">
              Email: hello@maybelhues.com <br />
              Hours: Mon – Fri, 9:00 AM – 6:00 PM EST <br />
              Private Studio Visits by Appointment
            </p>

            <div className="flex items-center gap-4 pt-2">
              <a href="#" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-[#0A414B] transition-colors" aria-label="Instagram">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-[#0A414B] transition-colors" aria-label="Pinterest">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.627 0-12 5.372-12 12 0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.124.347 2.317.535 3.554.535 6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z"/></svg>
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#F6F1EC]/50 font-normal">
          <p>© 2026 Maybel Hues Fine Art Studio. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Bespoke Art & Timeless Luxury</p>
        </div>
      </footer>
    </div>
  );
}
