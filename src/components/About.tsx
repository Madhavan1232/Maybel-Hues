"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";

export default function About() {
  const handleScrollToContact = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const element = document.getElementById("contact");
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
    <section id="about" className="pt-2 sm:pt-3 pb-24 md:pb-32 bg-[#FAF8F5] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Visual Artwork Living Room Setting (5 cols) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative order-2 lg:order-1"
          >
            <div className="relative mx-auto max-w-[420px]">
              {/* Decorative Frame Underlay */}
              <div className="absolute -inset-4 bg-[#F2EDE6] rounded-2xl rotate-2 pointer-events-none" />

              {/* Artwork Frame */}
              <div className="relative rounded-xl overflow-hidden bg-white p-3 shadow-lg border border-[#D8CEBF]">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#FAF8F5]">
                  <Image
                    src="/artworks/about-artist.jpeg"
                    alt="Maybel Hues Alpine River Framed Artwork"
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
              </div>

              {/* Studio Accent Badge */}
              <div className="absolute -bottom-5 -right-3 sm:-right-5 bg-[#0A414B] text-[#FAF8F5] p-4 sm:p-5 rounded-xl shadow-lg max-w-[240px] border border-white/15">
                <p className="text-xs sm:text-sm font-light leading-snug tracking-wide">
                  &ldquo;Artwork that feels personal, expressive, and made to belong.&rdquo;
                </p>
                <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#D8CEBF] block mt-2">
                  Maybel Hues
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Exact Client Bio & Narrative (7 cols) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6 order-1 lg:order-2"
          >
            <div className="inline-flex items-center gap-2">
              <span className="h-[1px] w-6 bg-[#0A414B]/60" />
              <span className="text-[11px] font-medium tracking-[0.22em] text-[#0A414B] uppercase">
                About The Artist
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-light text-[#122023] tracking-[-0.03em] leading-tight">
              I’m Maybel, the artist behind <br />
              <span className="font-normal text-[#0A414B]">
                Maybel Hues.
              </span>
            </h2>

            <div className="space-y-4 text-[#122023]/80 text-base sm:text-lg leading-relaxed font-normal">
              <p>
                I create original paintings inspired by nature, places, colours, and the little details that make a scene feel alive. My work is an exploration of atmosphere and emotion, with each piece painted by hand and developed with its own character.
              </p>

              <p>
                Maybel Hues is a space for artwork that feels personal, expressive, and made to belong.
              </p>
            </div>

            {/* Core Focus Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#D8CEBF]/60 text-xs">
              <div className="space-y-1">
                <span className="text-sm font-semibold tracking-tight text-[#0A414B] block">
                  Original Paintings
                </span>
                <p className="text-[#122023]/70 text-[11.5px] leading-relaxed">
                  Handcrafted canvases inspired by natural light and living scenes.
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-sm font-semibold tracking-tight text-[#0A414B] block">
                  Atmosphere & Emotion
                </span>
                <p className="text-[#122023]/70 text-[11.5px] leading-relaxed">
                  Layered tones and expressive brushwork with individual character.
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-sm font-semibold tracking-tight text-[#0A414B] block">
                  Made to Belong
                </span>
                <p className="text-[#122023]/70 text-[11.5px] leading-relaxed">
                  Artworks thoughtfully created to bring warmth and presence to spaces.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="#contact"
                onClick={handleScrollToContact}
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#0A414B] hover:text-[#072C33] border-b border-[#0A414B] pb-1 transition-all"
              >
                <span>Get in Touch with Maybel</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
