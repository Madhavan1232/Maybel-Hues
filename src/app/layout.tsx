import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans-family",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0A414B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://maybelhues.com"),
  title: "Maybel Hues | Bespoke Art & Timeless Luxury",
  description:
    "A refined artist portfolio showcasing bespoke artwork, original paintings and wall art by Maybel Hues.",
  keywords: [
    "Maybel Hues",
    "Maybel",
    "Bespoke Art",
    "Timeless Luxury",
    "Original Paintings",
    "Wall Murals",
    "Fine Art Portfolio",
    "Contemporary Artist",
  ],
  authors: [{ name: "Maybel Hues" }],
  openGraph: {
    title: "Maybel Hues | Bespoke Art & Timeless Luxury",
    description:
      "A refined artist portfolio showcasing bespoke artwork, original paintings and wall art by Maybel Hues.",
    url: "https://maybelhues.com",
    siteName: "Maybel Hues",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 800,
        alt: "Maybel Hues - Bespoke Art & Timeless Luxury",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sans.variable} scroll-smooth h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-[#FAF8F5] text-[#122023] selection:bg-[#0A414B] selection:text-[#FAF8F5]">
        {children}
      </body>
    </html>
  );
}
