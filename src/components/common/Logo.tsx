import Link from "next/link";
import Image from "next/image";

interface LogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  showSubtitle?: boolean;
}

export default function Logo({
  className = "",
  size = 52,
  showText = true,
  showSubtitle = true,
}: LogoProps) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-3 transition-opacity hover:opacity-90 ${className}`}
    >
      {/* Circular Logo Container — Clips out outer square checkerboard completely */}
      <div
        className="relative rounded-full overflow-hidden flex-shrink-0 border border-[#C0B6A8]/50 shadow-sm"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <Image
          src="/logo.png"
          alt="Maybel Hues Logo"
          width={size}
          height={size}
          priority
          className="w-full h-full object-cover scale-[1.02]"
        />
      </div>

      {showText && (
        <div className="flex flex-col text-left">
          <span className="font-serif text-base font-bold tracking-[0.2em] text-[#1E1C13] uppercase leading-tight group-hover:text-[#0A414B] transition-colors">
            MAYBEL HUES
          </span>
          {showSubtitle && (
            <span className="text-[9px] font-semibold tracking-[0.18em] text-[#436D6F] uppercase mt-0.5">
              BESPOKE ART &bull; TIMELESS LUXURY
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
