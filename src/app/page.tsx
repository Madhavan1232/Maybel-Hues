"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ArtworkShowcase from "@/components/ArtworkShowcase";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { Artwork } from "@/types/artwork";

export default function HomePage() {
  const [inquiryArtwork, setInquiryArtwork] = useState<Artwork | null>(null);

  const handleEnquireArtwork = (artwork: Artwork) => {
    setInquiryArtwork(artwork);
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      const navHeight = 80;
      const targetPosition =
        contactSection.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({
        top: targetPosition,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#122023] antialiased selection:bg-[#0A414B] selection:text-white">
      {/* 1. Glassmorphic Navigation Bar */}
      <Navbar />

      {/* Main Single-Page Content */}
      <main className="flex-grow">
        {/* 2. Hero Section */}
        <Hero />

        {/* 3. Artwork Showcase Section */}
        <ArtworkShowcase onEnquireArtwork={handleEnquireArtwork} />

        {/* 4. About the Artist & Studio Section */}
        <About />

        {/* 5. Contact & Commission Section */}
        <Contact
          key={inquiryArtwork ? inquiryArtwork.id : "default"}
          initialArtworkTitle={inquiryArtwork ? inquiryArtwork.title : undefined}
        />
      </main>

      {/* 6. Refined Minimalist Footer */}
      <Footer />
    </div>
  );
}
