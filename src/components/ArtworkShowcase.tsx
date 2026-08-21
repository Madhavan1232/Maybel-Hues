"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ARTWORKS } from "@/lib/artworks";
import { Artwork } from "@/types/artwork";
import ArtworkCard from "./ArtworkCard";
import ArtworkLightbox from "./ArtworkLightbox";

interface ArtworkShowcaseProps {
  onEnquireArtwork: (artwork: Artwork) => void;
}

export default function ArtworkShowcase({ onEnquireArtwork }: ArtworkShowcaseProps) {
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [galleryWidth, setGalleryWidth] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [firstCardWidth, setFirstCardWidth] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const firstCardRef = useRef<HTMLDivElement>(null);

  // Measure the gallery, first card, and viewport dynamically
  useEffect(() => {
    function measure() {
      if (galleryRef.current) {
        setGalleryWidth(galleryRef.current.scrollWidth);
      }
      if (firstCardRef.current) {
        setFirstCardWidth(firstCardRef.current.getBoundingClientRect().width);
      }
      setViewportWidth(window.innerWidth);
    }

    measure();

    const ro = new ResizeObserver(measure);
    if (galleryRef.current) ro.observe(galleryRef.current);
    if (firstCardRef.current) ro.observe(firstCardRef.current);
    window.addEventListener("resize", measure);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: scrollContainerRef,
    offset: ["start start", "end end"],
  });

  // How much to offset the strip so the first card is horizontally centered
  const CARD_GAP = typeof window !== "undefined"
    ? window.innerWidth >= 640 ? 32 : 24
    : 32;
  const initialOffset = firstCardWidth > 0
    ? (viewportWidth - firstCardWidth) / 2 - CARD_GAP
    : 0;

  // Trailing spacer width (pr-6 / pr-10 / pr-16 on the trailing div)
  const TRAIL_PADDING = typeof window !== "undefined"
    ? window.innerWidth >= 1024 ? 64 : window.innerWidth >= 640 ? 40 : 24
    : 64;

  // finalX = x position where the LAST card is centered in the viewport.
  // galleryWidth = full scrollWidth of the strip (includes trailing spacer).
  // Last card center in strip coords = galleryWidth - TRAIL_PADDING - firstCardWidth/2
  // We want: finalX + lastCardCenter = viewportWidth/2
  const lastCardCenter = galleryWidth - TRAIL_PADDING - firstCardWidth / 2;
  const finalX = viewportWidth / 2 - lastCardCenter;

  // Total distance the strip must travel: from initialOffset → finalX
  const totalDistance = Math.max(0, initialOffset - finalX);

  // x starts at initialOffset (first card centered) and ends at finalX (last card centered)
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    [initialOffset, finalX]
  );

  // For reduced-motion: render as a normal vertical grid
  if (shouldReduceMotion) {
    return (
      <section id="artwork" className="py-24 md:py-32 bg-[#F2EDE6]/40 border-t border-b border-[#D8CEBF]/60">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <SectionHeader />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-12">
            {ARTWORKS.map((artwork, idx) => (
              <ArtworkCard
                key={artwork.id}
                artwork={artwork}
                index={idx}
                onOpenLightbox={setSelectedArtwork}
              />
            ))}
          </div>
          <CalloutBanner />
        </div>
        <ArtworkLightbox
          artwork={selectedArtwork}
          artworks={ARTWORKS}
          onClose={() => setSelectedArtwork(null)}
          onSelectArtwork={setSelectedArtwork}
          onEnquire={(item) => onEnquireArtwork(item)}
        />
      </section>
    );
  }

  return (
    <>
      {/* ─── Artwork Section ─────────────────────────────────────────── */}
      {/*
        The outer section gives the ID and background.
        scroll-container provides height * numCards so there's enough
        vertical scroll room for the horizontal animation.
        sticky-wrapper is position:sticky and creates the viewport.
      */}
      <section
        id="artwork"
        className="bg-[#F2EDE6]/40 border-t border-b border-[#D8CEBF]/60 relative overflow-x-clip"
      >
        {/* Section Header — sits above the sticky animation area */}
        <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-2 sm:pt-3 pb-10 sm:pb-14">
          <SectionHeader />
        </div>

        {/*
          Scroll container: tall enough to create scroll distance.
          Each artwork gets ~100vh of scroll room, minus a bit.
          At 6 artworks: 600vh - 100vh (sticky height) = 500vh of real movement.
        */}
        <div
          ref={scrollContainerRef}
          style={{ height: `${ARTWORKS.length * 100}vh` }}
          className="relative"
        >
          {/* Sticky viewport — stays at the top while we scroll */}
          <div
            className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden"
            style={{ willChange: "transform" }}
          >
            {/* Scroll-progress indicator dots */}
            <ScrollIndicator
              scrollYProgress={scrollYProgress}
              count={ARTWORKS.length}
            />

            {/* Horizontally moving gallery strip */}
            <motion.div
              ref={galleryRef}
              style={{ x }}
              className="flex items-center"
              drag={false}
            >

              {ARTWORKS.map((artwork, idx) => (
                <div
                  key={artwork.id}
                  ref={idx === 0 ? firstCardRef : undefined}
                  className="flex-shrink-0 pr-6 sm:pr-8"
                  style={{ width: "clamp(300px, 82vw, 560px)" }}
                >
                  <ArtworkCard
                    artwork={artwork}
                    index={idx}
                    onOpenLightbox={setSelectedArtwork}
                  />
                </div>
              ))}

              {/* Trailing padding so last card clears the right edge */}
              <div className="flex-shrink-0 pr-6 sm:pr-10 lg:pr-16" />
            </motion.div>

            {/* Subtle scroll hint shown at start */}
            <ScrollHint scrollYProgress={scrollYProgress} />
          </div>
        </div>

        {/* Architectural mural callout — after the scroll animation */}
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-20">
          <CalloutBanner />
        </div>
      </section>

      {/* Lightbox Modal — outside the sticky container */}
      <ArtworkLightbox
        artwork={selectedArtwork}
        artworks={ARTWORKS}
        onClose={() => setSelectedArtwork(null)}
        onSelectArtwork={setSelectedArtwork}
        onEnquire={(item) => onEnquireArtwork(item)}
      />
    </>
  );
}

/* ─── Sub-components ─────────────────────────────────────────────────── */

function SectionHeader() {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div className="max-w-xl space-y-3">
        <div className="inline-flex items-center gap-2">
          <span className="h-[1px] w-6 bg-[#0A414B]/60" />
          <span className="text-[11px] font-medium tracking-[0.22em] text-[#0A414B] uppercase">
            Curated Collection
          </span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-light text-[#122023] tracking-[-0.03em] leading-tight">
          Selected Works & <br className="hidden sm:inline" />
          <span className="font-normal text-[#0A414B]">Bespoke Murals</span>
        </h2>
        <p className="text-sm sm:text-base text-[#122023]/75 leading-relaxed pt-1">
          Explore Maybel Hues' original paintings, textured studies, and hand-painted interior wall art.
          Scroll to move through the collection.
        </p>
      </div>
      <div className="flex-shrink-0 self-start md:self-end">
        <span className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-[#0A414B]/60 uppercase">
          <svg className="w-4 h-4 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
              d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
          Scroll to explore
        </span>
      </div>
    </div>
  );
}

function CalloutBanner() {
  return (
    <div className="bg-[#FAF8F5] rounded-2xl p-8 sm:p-10 border border-[#D8CEBF] flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
      <div className="space-y-2 text-center md:text-left">
        <span className="text-[10px] font-semibold tracking-[0.2em] text-[#0A414B] uppercase block">
          Architectural Integration
        </span>
        <h3 className="text-2xl sm:text-3xl font-light tracking-tight text-[#122023]">
          Bespoke Murals & Site-Specific Art
        </h3>
        <p className="text-xs sm:text-sm text-[#122023]/70 max-w-xl leading-relaxed">
          Every space holds a unique geometry and light. Maybel Hues collaborates directly with clients and
          designers to paint custom wall murals tailored to your interior architecture.
        </p>
      </div>
      <button
        onClick={() => {
          const el = document.getElementById("contact");
          if (el) {
            window.scrollTo({
              top: el.getBoundingClientRect().top + window.scrollY - 80,
              behavior: "smooth",
            });
          }
        }}
        className="flex-shrink-0 px-6 py-3 text-xs font-medium tracking-[0.16em] uppercase bg-[#0A414B] text-white hover:bg-[#072C33] rounded-full transition-all duration-200 shadow-xs cursor-pointer"
      >
        Commission Wall Art
      </button>
    </div>
  );
}

function ScrollIndicator({
  scrollYProgress,
  count,
}: {
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"];
  count: number;
}) {
  const activeIndex = useTransform(
    scrollYProgress,
    [0, 1],
    [0, count - 1]
  );

  return (
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className="h-1 rounded-full bg-[#0A414B]/30 overflow-hidden"
          style={{ width: 24 }}
        >
          <motion.div
            className="h-full bg-[#0A414B] rounded-full"
            style={{
              scaleX: useTransform(
                scrollYProgress,
                [i / count, (i + 1) / count],
                [0, 1]
              ),
              transformOrigin: "left",
            }}
          />
        </motion.div>
      ))}
    </div>
  );
}

function ScrollHint({
  scrollYProgress,
}: {
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const opacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  return (
    <motion.div
      style={{ opacity }}
      className="absolute right-6 sm:right-10 bottom-16 flex flex-col items-center gap-2 text-[#0A414B]/50"
    >
      <span className="text-[10px] font-medium tracking-[0.2em] uppercase">Scroll</span>
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </motion.div>
    </motion.div>
  );
}
