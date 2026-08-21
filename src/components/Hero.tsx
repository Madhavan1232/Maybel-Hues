"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { BRAND_INFO } from "@/lib/artworks";

export default function Hero() {
  const handleScrollTo = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    e.preventDefault();
    const element = document.getElementById(targetId);
    if (element) {
      const navHeight = 80;
      const targetPosition =
        element.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({
        top: targetPosition,
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-[90vh] pt-32 pb-20 md:pt-38 md:pb-26 flex items-center bg-[#FAF8F5] overflow-hidden"
    >
      {/* Subtle Cosmic / Atmospheric Background Elements */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-[#0A414B]/4 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 right-0 w-[400px] h-[400px] bg-[#C0B6A8]/15 rounded-full blur-2xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Modern Headline & Actions (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex flex-col justify-center space-y-6 sm:space-y-7"
          >
            {/* Eyebrow Tagline */}
            <div className="inline-flex items-center gap-3">
              <span className="h-[1px] w-7 bg-[#0A414B]/60" />
              <span className="text-[11px] font-medium tracking-[0.22em] text-[#0A414B] uppercase">
                {BRAND_INFO.tagline}
              </span>
            </div>

            {/* Main Modern Apple/Cosmic Headline */}
            <h1 className="text-4xl sm:text-6xl md:text-[68px] lg:text-[74px] font-light tracking-[-0.035em] text-[#122023] leading-[1.08]">
              Art that reflects <br />
              <span className="font-normal text-[#0A414B]">
                your story.
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-[#122023]/75 font-normal leading-relaxed max-w-xl">
              {BRAND_INFO.subheadline}
            </p>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link
                href="#artwork"
                onClick={(e) => handleScrollTo(e, "artwork")}
                className="inline-flex items-center justify-center px-7 py-3.5 text-xs font-medium tracking-[0.16em] uppercase bg-[#0A414B] text-[#FAF8F5] hover:bg-[#072C33] rounded-full transition-all duration-200 shadow-xs hover:shadow-md text-center cursor-pointer"
              >
                View Artwork
              </Link>

              <Link
                href="#contact"
                onClick={(e) => handleScrollTo(e, "contact")}
                className="inline-flex items-center justify-center px-7 py-3.5 text-xs font-medium tracking-[0.16em] uppercase border border-[#0A414B]/40 text-[#0A414B] hover:border-[#0A414B] hover:bg-[#0A414B]/5 rounded-full transition-all duration-200 text-center cursor-pointer"
              >
                Get In Touch
              </Link>
            </div>

            {/* Micro Tags */}
            <div className="pt-3 flex items-center gap-6 text-xs text-[#122023]/60">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0A414B]" />
                <span className="font-normal tracking-wide">Original Paintings</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0A414B]" />
                <span className="font-normal tracking-wide">Bespoke Wall Murals</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Hero Artwork Centerpiece (5 cols) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[420px] sm:max-w-[460px]">
              {/* Editorial Frame Background Layer */}
              <div className="absolute -inset-3 bg-[#EAE3D9]/60 rounded-2xl -rotate-1 pointer-events-none" />

              {/* Artwork Container */}
              <div className="relative rounded-xl overflow-hidden bg-white p-3 sm:p-4 shadow-xl border border-[#D8CEBF]/80">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#F2EDE6]">
                  <Image
                    src="/artworks/botanical-leaves.jpeg"
                    alt="Maybel Hues Botanical Study Artwork"
                    fill
                    priority
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 460px"
                    className="object-cover transition-transform duration-700 hover:scale-105"
                  />
                  {/* Subtle Gradient Vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#122023]/35 via-transparent to-transparent pointer-events-none" />

                  {/* Artwork Tag Badge */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white drop-shadow-sm">
                    <span className="text-[9.5px] font-semibold tracking-[0.16em] uppercase bg-[#122023]/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
                      Original Studio Piece
                    </span>
                    <span className="text-[11px] font-medium tracking-wide text-white/95">
                      Botanical Canopy
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
