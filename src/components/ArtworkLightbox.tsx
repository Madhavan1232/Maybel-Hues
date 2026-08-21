"use client";

import { useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { Artwork } from "@/types/artwork";

interface ArtworkLightboxProps {
  artwork: Artwork | null;
  artworks: Artwork[];
  onClose: () => void;
  onSelectArtwork: (artwork: Artwork) => void;
  onEnquire: (artwork: Artwork) => void;
}

export default function ArtworkLightbox({
  artwork,
  artworks,
  onClose,
  onSelectArtwork,
  onEnquire,
}: ArtworkLightboxProps) {
  const currentIndex = artwork
    ? artworks.findIndex((item) => item.id === artwork.id)
    : -1;

  const handleNext = useCallback(() => {
    if (currentIndex >= 0 && currentIndex < artworks.length - 1) {
      onSelectArtwork(artworks[currentIndex + 1]);
    } else if (currentIndex === artworks.length - 1) {
      onSelectArtwork(artworks[0]);
    }
  }, [currentIndex, artworks, onSelectArtwork]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      onSelectArtwork(artworks[currentIndex - 1]);
    } else if (currentIndex === 0) {
      onSelectArtwork(artworks[artworks.length - 1]);
    }
  }, [currentIndex, artworks, onSelectArtwork]);

  useEffect(() => {
    if (!artwork) return;

    // Lock body scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [artwork, onClose, handleNext, handlePrev]);

  if (!artwork) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#072C33]/85 backdrop-blur-md"
        />

        {/* Top Control Bar */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-8 z-20 flex items-center gap-3">
          <button
            onClick={onClose}
            aria-label="Close Lightbox"
            className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur-sm border border-white/20 transition-all cursor-pointer"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-5xl w-full max-h-[92vh] flex flex-col lg:flex-row bg-[#FAF8F5] rounded-2xl overflow-hidden shadow-2xl border border-[#D8CEBF]"
        >
          {/* Image Container */}
          <div className="relative flex-1 min-h-[320px] sm:min-h-[450px] lg:min-h-[580px] bg-[#122023] flex items-center justify-center overflow-hidden">
            <Image
              src={artwork.image}
              alt={artwork.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 70vw"
              className="object-contain p-2 sm:p-4"
            />

            {/* Navigation Arrows on image overlay */}
            <button
              onClick={handlePrev}
              aria-label="Previous artwork"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs transition-all cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            <button
              onClick={handleNext}
              aria-label="Next artwork"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs transition-all cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>

          {/* Details Sidebar */}
          <div className="lg:w-[360px] p-6 sm:p-8 flex flex-col justify-between bg-[#FAF8F5] overflow-y-auto">
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#2B7688] block mb-1">
                  {artwork.categoryLabel}
                </span>
                <h3 className="text-2xl sm:text-3xl font-light tracking-tight text-[#122023] leading-snug">
                  {artwork.title}
                </h3>
              </div>

              <div className="pt-2 border-t border-[#D8CEBF]/60 space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-[#122023]/60 uppercase tracking-wider text-[10px] block">
                    Medium
                  </span>
                  <p className="text-[#122023] font-medium mt-0.5">
                    {artwork.medium}
                  </p>
                </div>

                <div className="pt-2">
                  <span className="font-semibold text-[#122023]/60 uppercase tracking-wider text-[10px] block">
                    Details
                  </span>
                  <p className="text-[#122023]/80 leading-relaxed mt-0.5 text-xs">
                    {artwork.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#D8CEBF]/60 space-y-3">
              <button
                onClick={() => {
                  onClose();
                  onEnquire(artwork);
                }}
                className="w-full py-3.5 px-4 text-xs font-medium tracking-[0.16em] uppercase bg-[#0A414B] text-white hover:bg-[#072C33] rounded-full transition-colors text-center cursor-pointer shadow-xs"
              >
                Enquire About This Piece
              </button>

              <p className="text-[10px] text-center text-[#122023]/50">
                Piece {currentIndex + 1} of {artworks.length} &bull; Use &larr; &rarr; keys to navigate
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
