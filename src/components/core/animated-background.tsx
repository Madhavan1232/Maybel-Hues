"use client";

import { AnimatePresence, motion } from "motion/react";
import React, { Children, useState, useId } from "react";

export interface AnimatedBackgroundProps {
  children: React.ReactNode[];
  defaultValue?: string;
  onValueChange?: (newActiveId: string | null) => void;
  className?: string;
  transition?: any;
  enableHover?: boolean;
}

export function AnimatedBackground({
  children,
  defaultValue = "Home",
  onValueChange,
  className,
  transition = { type: "spring", stiffness: 400, damping: 35, mass: 0.8 },
  enableHover = true,
}: AnimatedBackgroundProps) {
  const [activeId, setActiveId] = useState<string | null>(defaultValue);
  const uniqueId = useId();

  const handleSetActiveId = (id: string | null) => {
    setActiveId(id);
    onValueChange?.(id);
  };

  return (
    <div
      className="flex flex-row items-center gap-4 sm:gap-6 md:gap-8 lg:gap-10 relative"
      onMouseLeave={() => enableHover && handleSetActiveId(defaultValue)}
    >
      {Children.map(children, (child: any, index) => {
        if (!React.isValidElement(child)) return null;

        const id = (child.props as any)["data-id"] ?? String(index);
        const isActive = activeId === id;

        return (
          <div
            key={id}
            className="relative flex items-center justify-center pt-0.5 pb-1 cursor-pointer"
            onMouseEnter={() => enableHover && handleSetActiveId(id)}
          >
            {/* Sleek Shared Traveling Underline Line */}
            <AnimatePresence>
              {isActive && (
                <motion.div
                  layoutId={`single-nav-underline-${uniqueId}`}
                  className={`absolute bottom-0 left-1 right-1 h-[1.5px] bg-[#0A414B] rounded-full opacity-90 pointer-events-none ${className || ""}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                />
              )}
            </AnimatePresence>

            <div className={`relative z-10 transition-colors duration-200 ${isActive ? "text-[#0A414B] font-bold" : "text-[#1E1C13]/70 font-semibold"}`}>
              {child}
            </div>
          </div>
        );
      })}
    </div>
  );
}
