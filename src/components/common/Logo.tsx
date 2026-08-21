import Link from "next/link";
import Image from "next/image";

interface LogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  showSubtitle?: boolean;
  lightMode?: boolean;
}

export default function Logo({
  className = "",
  size = 44,
  showText = true,
  showSubtitle = true,
  lightMode = false,
}: LogoProps) {
  return (
    <Link
      href="#hero"
      className={`group inline-flex items-center gap-3 transition-opacity hover:opacity-90 ${className}`}
    >
      {/* Circular Logo Container */}
      <div
        className="relative rounded-full overflow-hidden flex-shrink-0 border border-[#0A414B]/15 shadow-xs bg-[#FAF8F5]"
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
          <span
            className={`text-sm sm:text-[15px] font-semibold tracking-[0.22em] uppercase leading-tight transition-colors ${
              lightMode
                ? "text-[#FAF8F5] group-hover:text-[#FAF8F5]/80"
                : "text-[#122023] group-hover:text-[#0A414B]"
            }`}
          >
            MAYBEL HUES
          </span>
          {showSubtitle && (
            <span
              className={`text-[8.5px] font-medium tracking-[0.2em] uppercase mt-0.5 ${
                lightMode ? "text-[#FAF8F5]/70" : "text-[#436D6F]"
              }`}
            >
              BESPOKE ART &bull; TIMELESS LUXURY
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
