"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { BRAND_INFO } from "@/lib/artworks";
import { ContactFormData } from "@/types/artwork";

interface ContactProps {
  initialArtworkTitle?: string;
}

export default function Contact({ initialArtworkTitle }: ContactProps) {
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    message: initialArtworkTitle
      ? `Hello Maybel,\n\nI am interested in commissioning or learning more about your artwork "${initialArtworkTitle}".`
      : "",
  });

  const [formErrors, setFormErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});

  const [isMailtoTriggered, setIsMailtoTriggered] = useState<boolean>(false);

  const validate = (): boolean => {
    const errors: typeof formErrors = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = "Please enter your name.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (!formData.message.trim() || formData.message.trim().length < 5) {
      errors.message = "Please enter a message (at least 5 characters).";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const recipient = BRAND_INFO.email;
    const subject = "New Enquiry from Maybel Hues Website";
    const body = `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\nMessage:\n${formData.message.trim()}`;

    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    // Trigger user's default email client
    window.location.href = mailtoUrl;

    setIsMailtoTriggered(true);
  };

  return (
    <section
      id="contact"
      className="pt-2 sm:pt-3 pb-24 md:pb-32 bg-[#FAF8F5] border-t border-[#D8CEBF]/60 relative"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Contact Information & Direct Channels (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 space-y-8"
          >
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2">
                <span className="h-[1px] w-6 bg-[#0A414B]/60" />
                <span className="text-[11px] font-medium tracking-[0.22em] text-[#0A414B] uppercase">
                  Get In Touch
                </span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-light text-[#122023] tracking-[-0.03em] leading-tight">
                Commission an <br />
                <span className="font-normal text-[#0A414B]">
                  Original Artwork
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#122023]/75 leading-relaxed pt-1">
                Whether you are interested in a private canvas commission, custom wall mural, or have an enquiry regarding available artworks, feel free to reach out directly.
              </p>
            </div>

            {/* Direct Details Box */}
            <div className="bg-[#F2EDE6]/60 rounded-2xl p-6 sm:p-7 border border-[#D8CEBF]/80 space-y-5">
              {/* Direct Email */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#0A414B] text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#436D6F] block">
                    Email
                  </span>
                  <a
                    href={`mailto:${BRAND_INFO.email}`}
                    className="text-sm font-semibold text-[#122023] hover:text-[#0A414B] transition-colors"
                  >
                    {BRAND_INFO.email}
                  </a>
                  <p className="text-[11px] text-[#122023]/60 mt-0.5">
                    Direct studio communication.
                  </p>
                </div>
              </div>

              {/* Direct Phone / Contact Number */}
              <div className="flex items-start gap-4 pt-4 border-t border-[#D8CEBF]/60">
                <div className="w-10 h-10 rounded-full bg-[#0A414B] text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#436D6F] block">
                    WhatsApp
                  </span>
                  <a
                    href={`https://wa.me/${BRAND_INFO.phone.replace(/\D/g, "")}?text=${encodeURIComponent("Hi, I'm interested in your artwork. Could you tell me more?")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[#122023] hover:text-[#0A414B] transition-colors"
                  >
                    {BRAND_INFO.phoneDisplay}
                  </a>
                  <p className="text-[11px] text-[#122023]/60 mt-0.5">
                    Opens WhatsApp with a message ready to send.
                  </p>
                </div>
              </div>

              {/* Instagram Channel */}
              <div className="flex items-start gap-4 pt-4 border-t border-[#D8CEBF]/60">
                <div className="w-10 h-10 rounded-full bg-[#0A414B] text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
                  {/* Instagram icon — inline SVG from Simple Icons */}
                  <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12c0 3.259.014 3.668.072 4.948.058 1.277.262 2.148.558 2.913.306.789.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24c3.259 0 3.668-.014 4.948-.072 1.277-.058 2.148-.262 2.913-.558.789-.306 1.459-.717 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947 0-3.259-.014-3.667-.072-4.947-.06-1.277-.262-2.149-.558-2.913-.306-.789-.717-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/>
                  </svg>
                </div>
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#436D6F] block">
                    Instagram
                  </span>
                  <a
                    href={BRAND_INFO.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[#122023] hover:text-[#0A414B] transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>{BRAND_INFO.instagramHandle}</span>
                    <span className="text-xs">&#x2197;</span>
                  </a>
                  <p className="text-[11px] text-[#122023]/60 mt-0.5">
                    Explore latest works &amp; studio updates.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: 100% Frontend mailto Contact Form (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="bg-white rounded-2xl p-7 sm:p-10 border border-[#D8CEBF] shadow-lg">
              <h3 className="text-2xl font-light tracking-tight text-[#122023] mb-2">
                Send an Enquiry
              </h3>
              <p className="text-xs text-[#122023]/65 mb-6">
                Click send to open your default email app with your enquiry pre-populated for Maybel Hues.
              </p>

              {/* Status Notice after mailto is launched */}
              {isMailtoTriggered && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="mb-6 px-4 py-4 rounded-xl flex items-start gap-3.5"
                  style={{
                    backgroundColor: "#E8F1F2",
                    border: "1px solid #B7CFD2",
                  }}
                  role="status"
                  aria-live="polite"
                >
                  {/* Info icon */}
                  <svg
                    className="flex-shrink-0 mt-0.5"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#0B5563"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="8" strokeWidth="2.5" />
                    <line x1="12" y1="12" x2="12" y2="16" />
                  </svg>

                  {/* Message */}
                  <div className="min-w-0">
                    <p
                      className="text-[13px] sm:text-sm font-semibold leading-snug"
                      style={{ color: "#12343B" }}
                    >
                      Your email app has been opened with your enquiry pre-filled.
                    </p>
                    <p
                      className="text-[12px] sm:text-[13px] font-normal leading-relaxed mt-1"
                      style={{ color: "#12343B", opacity: 0.78 }}
                    >
                      Please review the message and click{" "}
                      <span className="font-semibold" style={{ color: "#12343B", opacity: 1 }}>
                        Send
                      </span>{" "}
                      to deliver it to{" "}
                      <span
                        className="font-semibold tracking-tight"
                        style={{ color: "#0B5563" }}
                      >
                        {BRAND_INFO.email}
                      </span>
                      .
                    </p>
                  </div>
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* Name Field */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#122023] mb-1.5"
                  >
                    Your Name <span className="text-[#0A414B]">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Eleanor Vance"
                    className={`w-full px-4 py-3 text-sm rounded-xl bg-[#FAF8F5] border text-[#122023] placeholder-[#122023]/40 focus:outline-none transition-colors ${
                      formErrors.name
                        ? "border-red-400 focus:border-red-500"
                        : "border-[#D8CEBF] focus:border-[#0A414B]"
                    }`}
                  />
                  {formErrors.name && (
                    <p className="text-xs text-red-600 mt-1">
                      {formErrors.name}
                    </p>
                  )}
                </div>

                {/* Email Field */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#122023] mb-1.5"
                  >
                    Your Email <span className="text-[#0A414B]">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. eleanor@example.com"
                    className={`w-full px-4 py-3 text-sm rounded-xl bg-[#FAF8F5] border text-[#122023] placeholder-[#122023]/40 focus:outline-none transition-colors ${
                      formErrors.email
                        ? "border-red-400 focus:border-red-500"
                        : "border-[#D8CEBF] focus:border-[#0A414B]"
                    }`}
                  />
                  {formErrors.email && (
                    <p className="text-xs text-red-600 mt-1">
                      {formErrors.email}
                    </p>
                  )}
                </div>

                {/* Message Field */}
                <div>
                  <label
                    htmlFor="message"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#122023] mb-1.5"
                  >
                    Your Message & Details <span className="text-[#0A414B]">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about desired artwork ideas, dimensions, or wall space..."
                    className={`w-full px-4 py-3 text-sm rounded-xl bg-[#FAF8F5] border text-[#122023] placeholder-[#122023]/40 focus:outline-none transition-colors resize-y ${
                      formErrors.message
                        ? "border-red-400 focus:border-red-500"
                        : "border-[#D8CEBF] focus:border-[#0A414B]"
                    }`}
                  />
                  {formErrors.message && (
                    <p className="text-xs text-red-600 mt-1">
                      {formErrors.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 text-xs font-medium tracking-[0.18em] uppercase bg-[#0A414B] text-[#FAF8F5] hover:bg-[#072C33] rounded-full transition-all duration-200 shadow-xs hover:shadow-md flex items-center justify-center cursor-pointer gap-2"
                  >
                    <span>SEND MESSAGE</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
