"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "motion/react";

export interface Artwork {
  id: number;
  title: string;
  category: string;
  medium: string;
  dimensions: string;
  image: string;
  tag: string;
}

interface AppleArtworkCarouselProps {
  items: Artwork[];
  onSelectArtwork?: (item: Artwork) => void;
}

export default function AppleArtworkCarousel({
  items,
  onSelectArtwork,
}: AppleArtworkCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);
  const [dragDistance, setDragDistance] = useState(0);
  const isAdjustingScroll = useRef(false);

  // Triple clone items to create a seamless infinite loop buffer (Set 0, Set 1, Set 2)
  const displayItems =
    items.length > 0
      ? [...items, ...items, ...items, ...items, ...items]
      : [];

  const singleSetCount = items.length;

  // Recalculate and reset scroll position to the middle set (Set 2)
  const resetToMiddleSet = useCallback(() => {
    const container = containerRef.current;
    if (!container || singleSetCount === 0) return;

    const firstCard = container.querySelector<HTMLElement>("[data-card-item]");
    if (!firstCard) return;

    const cardWidth = firstCard.offsetWidth;
    const style = window.getComputedStyle(container);
    const gap = parseFloat(style.gap || "24px") || 24;
    const singleSetWidth = singleSetCount * (cardWidth + gap);

    // Position in middle set (index 2 of 5 sets)
    isAdjustingScroll.current = true;
    container.scrollLeft = singleSetWidth * 2;
    setTimeout(() => {
      isAdjustingScroll.current = false;
    }, 50);
  }, [singleSetCount]);

  // Initial scroll setup when items or category change
  useEffect(() => {
    resetToMiddleSet();
  }, [items, resetToMiddleSet]);

  // Seamless boundary detection during scrolling
  const handleScroll = () => {
    const container = containerRef.current;
    if (!container || singleSetCount === 0 || isAdjustingScroll.current) return;

    const firstCard = container.querySelector<HTMLElement>("[data-card-item]");
    if (!firstCard) return;

    const cardWidth = firstCard.offsetWidth;
    const style = window.getComputedStyle(container);
    const gap = parseFloat(style.gap || "24px") || 24;
    const singleSetWidth = singleSetCount * (cardWidth + gap);

    if (singleSetWidth <= 0) return;

    // Boundary checks: if we scroll into set 0 or set 4, silently jump by ±singleSetWidth
    if (container.scrollLeft < singleSetWidth * 1.2) {
      isAdjustingScroll.current = true;
      container.scrollLeft += singleSetWidth * 2;
      setTimeout(() => {
        isAdjustingScroll.current = false;
      }, 30);
    } else if (container.scrollLeft > singleSetWidth * 3.2) {
      isAdjustingScroll.current = true;
      container.scrollLeft -= singleSetWidth * 2;
      setTimeout(() => {
        isAdjustingScroll.current = false;
      }, 30);
    }
  };

  // Drag-to-scroll Mouse Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    const container = containerRef.current;
    if (!container) return;
    setIsMouseDown(true);
    setStartX(e.pageX - container.offsetLeft);
    setScrollLeftState(container.scrollLeft);
    setDragDistance(0);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDown) return;
    const container = containerRef.current;
    if (!container) return;

    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.5; // Drag sensitivity factor
    setDragDistance((prev) => prev + Math.abs(e.movementX));
    container.scrollLeft = scrollLeftState - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsMouseDown(false);
  };

  // Scroll Navigation Buttons
  const scrollPrev = () => {
    const container = containerRef.current;
    if (!container) return;

    const firstCard = container.querySelector<HTMLElement>("[data-card-item]");
    const step = firstCard ? firstCard.offsetWidth + 24 : 460;
    container.scrollBy({ left: -step, behavior: "smooth" });
  };

  const scrollNext = () => {
    const container = containerRef.current;
    if (!container) return;

    const firstCard = container.querySelector<HTMLElement>("[data-card-item]");
    const step = firstCard ? firstCard.offsetWidth + 24 : 460;
    container.scrollBy({ left: step, behavior: "smooth" });
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-16 text-[#1E1C13]/60 text-sm font-medium">
        No artwork pieces found in this category.
      </div>
    );
  }

  return (
    <div className="relative w-full group/carousel select-none">
      {/* Top Controls Bar: Arrow Navigation Buttons */}
      <div className="flex items-center justify-end gap-3 mb-2 px-1">
        <span className="text-[10px] font-semibold tracking-wider text-[#1E1C13]/50 uppercase hidden sm:inline-block mr-2 font-sans">
          Swipe or Scroll to Explore
        </span>
        <button
          onClick={scrollPrev}
          aria-label="Previous artwork"
          className="w-10 h-10 rounded-full bg-white border border-[#C0B6A8]/70 shadow-sm text-[#1E1C13] hover:bg-[#0A414B] hover:text-white hover:border-[#0A414B] transition-all flex items-center justify-center cursor-pointer active:scale-95 focus:outline-none"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={scrollNext}
          aria-label="Next artwork"
          className="w-10 h-10 rounded-full bg-white border border-[#C0B6A8]/70 shadow-sm text-[#1E1C13] hover:bg-[#0A414B] hover:text-white hover:border-[#0A414B] transition-all flex items-center justify-center cursor-pointer active:scale-95 focus:outline-none"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Horizontal Infinite Carousel Track */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className={`flex items-stretch gap-6 overflow-x-auto scrollbar-none py-2 px-1 cursor-grab ${
          isMouseDown ? "cursor-grabbing select-none" : ""
        }`}
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {displayItems.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            data-card-item
            onClick={() => {
              if (dragDistance < 10 && onSelectArtwork) {
                onSelectArtwork(item);
              }
            }}
            className="group/card flex-shrink-0 w-[84vw] sm:w-[360px] md:w-[410px] lg:w-[430px] h-[460px] bg-white rounded-[24px] border border-[#C0B6A8]/50 shadow-[0_4px_24px_rgba(30,28,19,0.06)] hover:shadow-[0_16px_40px_rgba(30,28,19,0.12)] transition-all duration-500 ease-out flex flex-col overflow-hidden hover:-translate-y-1.5"
          >
            {/* Top Large Artwork Image Container */}
            <div className="relative h-[260px] w-full overflow-hidden bg-[#EAE4DC] border-b border-[#C0B6A8]/30">
              <img
                src={item.image}
                alt={item.title}
                draggable={false}
                onError={(e) => {
                  e.currentTarget.src = "/golden-horizon.svg";
                }}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-105 select-none pointer-events-none"
              />
              {/* Premium Pill/Badge Label */}
              <div className="absolute top-4 left-4 z-10">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest bg-[#1E1C13]/85 text-white backdrop-blur-md shadow-sm border border-white/20">
                  {item.tag}
                </span>
              </div>
            </div>

            {/* Bottom Apple-Inspired Information Section */}
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between bg-white">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] text-[#436D6F] uppercase block mb-1 font-sans">
                  {item.category}
                </span>
                <h3 className="font-sans text-[20px] sm:text-[22px] font-bold text-[#1E1C13] tracking-[-0.02em] group-hover/card:text-[#0A414B] transition-colors leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-[#1E1C13]/70 mt-1 font-normal line-clamp-1 font-sans">
                  {item.medium}
                </p>
              </div>

              {/* Bottom Metadata & CTA Row */}
              <div className="pt-4 border-t border-[#C0B6A8]/30 flex items-center justify-between text-xs text-[#1E1C13]/60 font-medium font-sans">
                <span className="text-xs tracking-wide text-[#1E1C13]/80 font-sans">
                  {item.dimensions}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A414B] group-hover/card:translate-x-1 transition-transform duration-300 font-sans">
                  <span>View Piece</span>
                  <span className="text-sm">&rarr;</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
