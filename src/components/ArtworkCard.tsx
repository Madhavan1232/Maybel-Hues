"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Artwork } from "@/types/artwork";

interface ArtworkCardProps {
  artwork: Artwork;
  onOpenLightbox: (artwork: Artwork) => void;
  index: number;
}

export default function ArtworkCard({
  artwork,
  onOpenLightbox,
  index,
}: ArtworkCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.08, 0.32) }}
      onClick={() => onOpenLightbox(artwork)}
      className="group relative cursor-pointer flex flex-col w-full bg-white rounded-2xl overflow-hidden border border-[#D8CEBF]/65 shadow-[0_4px_24px_-4px_rgba(18,32,35,0.06)] hover:shadow-[0_20px_48px_-8px_rgba(10,65,75,0.15)] hover:border-[#0A414B]/25 transition-all duration-500 ease-out hover:-translate-y-1 select-none"
    >
      {/* ── Image Area: fixed viewport-relative height so all cards feel consistent ── */}
      <div className="relative w-full overflow-hidden bg-[#F2EDE6]/60"
        style={{ height: "clamp(220px, 42vh, 400px)" }}
      >
        <Image
          src={artwork.image}
          alt={artwork.title}
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 75vw, 560px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />

        {/* Hover scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A414B]/80 via-[#0A414B]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-350 ease-in-out flex flex-col justify-end p-5 text-white">
          <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-350">
            <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#D8CEBF] block mb-1">
              Click to Expand
            </span>
            <p className="text-xs text-white/95 line-clamp-1 font-normal">
              {artwork.medium}
            </p>
          </div>
        </div>

        {/* Category pill */}
        <div className="absolute top-4 left-4 z-10">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-[9px] font-semibold uppercase tracking-[0.16em] backdrop-blur-md shadow-xs border ${
              artwork.category === "wall"
                ? "bg-[#0A414B]/90 text-white border-white/20"
                : "bg-[#122023]/80 text-white border-white/20"
            }`}
          >
            {artwork.tag}
          </span>
        </div>
      </div>

      {/* ── Information Area ── */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between bg-white">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.18em] text-[#2B7688] uppercase block mb-1.5">
            {artwork.categoryLabel}
          </span>
          <h3 className="text-[18px] sm:text-[20px] font-semibold tracking-tight text-[#122023] group-hover:text-[#0A414B] transition-colors leading-snug">
            {artwork.title}
          </h3>
          <p className="text-xs sm:text-[13px] text-[#122023]/68 mt-2 line-clamp-2 leading-relaxed">
            {artwork.description}
          </p>
        </div>

        {/* Footer row */}
        <div className="pt-5 mt-4 border-t border-[#D8CEBF]/40 flex items-center justify-between">
          <span className="text-[11px] text-[#122023]/50 font-normal">
            {artwork.category === "wall" ? "Interior Wall Mural" : "Maybel Hues Collection"}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#0A414B] group-hover:translate-x-1 transition-transform duration-300 uppercase">
            <span>View Piece</span>
            <span>&rarr;</span>
          </span>
        </div>
      </div>
    </motion.div>
  );
}
