"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import apiClient from "@/services/apiClient";
import { ScrollToTop } from "@/components/ui/ScrollToTop";


const FOOTER_LINKS = {
  quickLinks: [
    { label: "About Us", href: "/about" },
    { label: "Admission 2026", href: "/admission-2026" },
    { label: "Go Abroad", href: "/go-abroad" },
    { label: "Contact Us", href: "/contact" },
  ],

  courses: [
    { label: "Engineering", href: "/courses?category=engineering" },
    { label: "Medical", href: "/courses?category=medical" },
    { label: "Management", href: "/courses?category=management" },
    { label: "Arts", href: "/courses?category=arts" },
    { label: "Explore Colleges", href: "/colleges" },
  ],

  resources: [
    { label: "Blog", href: "/blog" },
    { label: "IELTS Prep", href: "/ielts-material" },
    { label: "Scholarships", href: "/scholarships" },
  ],
};

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/collegelauncher/",
  },

  {
    label: "YouTube",
    href: "https://www.youtube.com/@Collegelauncher/",
  },

  {
    label: "Instagram",
    href: "https://www.instagram.com/collegelaunchers/",
  },

  // NEW
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
  },

  {
    label: "Twitter",
    href: "https://twitter.com/",
  },
];

const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  Facebook: (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.613 23.027 24 18.062 24 12.073z" />
    </svg>
  ),

  YouTube: (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),

  Instagram: (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2c2.717 0 3.056.01 4.122.06 1.065.05 1.79.217 2.428.465.66.254 1.216.598 1.772 1.153a4.908 4.908 0 011.153 1.772c.247.637.415 1.363.465 2.428.047 1.066.06 1.405.06 4.122 0 2.717-.01 3.056-.06 4.122-.05 1.065-.218 1.79-.465 2.428a4.883 4.883 0 01-1.153 1.772 4.915 4.915 0 01-1.772 1.153c-.637.247-1.363.415-2.428.465-1.066.047-1.405.06-4.122.06-2.717 0-3.056-.01-4.122-.06-1.065-.05-1.79-.218-2.428-.465a4.89 4.89 0 01-1.772-1.153 4.904 4.904 0 01-1.153-1.772c-.248-.637-.415-1.363-.465-2.428C2.013 15.056 2 14.717 2 12c0-2.717.01-3.056.06-4.122.05-1.066.207-1.79.465-2.428a4.88 4.88 0 011.153-1.772A4.897 4.897 0 015.45 2.525c.638-.248 1.362-.415 2.428-.465C8.944 2.013 9.283 2 12 2zm0 1.802c-2.67 0-2.986.01-4.04.058-.976.045-1.505.207-1.858.344-.466.182-.8.398-1.15.748-.35.35-.566.684-.748 1.15-.137.353-.3.882-.344 1.857-.048 1.055-.058 1.37-.058 4.041 0 2.67.01 2.986.058 4.04.045.976.207 1.505.344 1.858.182.466.398.8.748 1.15.35.35.684.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058 2.67 0 2.987-.01 4.04-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.684.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041 0-2.67-.01-2.986-.058-4.04-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.055-.048-1.37-.058-4.041-.058zm0 3.063a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 8.468a3.333 3.333 0 100-6.666 3.333 3.333 0 000 6.666zm6.538-8.671a1.2 1.2 0 11-2.4 0 1.2 1.2 0 012.4 0z" />
    </svg>
  ),

  // NEW LINKEDIN
  LinkedIn: (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.447 20.452H16.89V14.87c0-1.331-.027-3.045-1.856-3.045-1.857 0-2.141 1.45-2.141 2.948v5.679H9.337V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.063 2.063 0 110-4.126 2.063 2.063 0 010 4.126zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),

  // NEW TWITTER / X
  Twitter: (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M18.244 2H21.5l-7.11 8.13L22.75 22h-6.54l-5.123-6.697L5.23 22H1.97l7.605-8.695L1.5 2h6.706l4.63 6.11L18.244 2zm-1.144 18h1.803L7.23 3.9H5.296L17.1 20z" />
    </svg>
  ),
};

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubmitting(true);
    try {
      await apiClient.post("/public/leads", {
        name: "Newsletter Subscriber",
        email: email,
        phone: "0000000000",
        source: "website",
        message: "Subscribed to newsletter via footer."
      });
      alert("Thank you! You have subscribed to our newsletter.");
      setEmail("");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to subscribe. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>

      <footer className="bg-primary-topbar text-muted-foreground">
        <div className="container mx-auto px-6 py-16 md:py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-10 md:gap-12">
            {/* Brand Column */}
            <div className="space-y-5">
              <Link href="/" className="inline-flex items-center gap-3">
                <Image
                  src="/dark_theme_logo2.png"
                  alt="College Launcher"
                  width={80}
                  height={80}
                  className="h-20 w-20 md:h-24 md:w-24 object-contain"
                />
              </Link>

              <p className="text-sm leading-relaxed text-muted-foreground max-w-xs">
                Your gateway to quality education. Find the best colleges,
                courses, and make informed decisions about your future.
              </p>

              <div className="flex flex-wrap gap-3">
                {SOCIAL_LINKS.map((social) => (
                  <Link
                    key={social.label}
                    href={social.href}
                    target="_blank" rel="noopener noreferrer"
                    className="w-10 h-10 bg-primary/80 rounded-lg flex items-center justify-center text-muted-foreground transition-all hover:bg-accent hover:text-white hover:shadow-lg hover:shadow-orange-500/20"
                    aria-label={social.label}
                  >
                    {SOCIAL_ICONS[social.label]}
                  </Link>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
                Quick Links
              </h4>

              <ul className="space-y-3">
                {FOOTER_LINKS.quickLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-accent transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Courses */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
                Courses
              </h4>

              <ul className="space-y-3">
                {FOOTER_LINKS.courses.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-accent transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
                Resources
              </h4>

              <ul className="space-y-3">
                {FOOTER_LINKS.resources.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-accent transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
                Contact
              </h4>

              <ul className="space-y-3 text-sm">
                <li>
                  <Link
                    href="tel:9690011122"
                    className="text-muted-foreground hover:text-accent transition-colors"
                  >
                    +91 9690011122
                  </Link>
                </li>

                <li>
                  <Link
                    href="mailto:contact@collegelauncher.in"
                    className="text-muted-foreground hover:text-accent transition-colors whitespace-nowrap"
                  >
                    contact@collegelauncher.in
                  </Link>
                </li>
                <li>
                  <Link
                    href="mailto:hello@collegelauncher.in"
                    className="text-muted-foreground hover:text-accent transition-colors whitespace-nowrap"
                  >
                    hello@collegelauncher.in
                  </Link>
                </li>


                <li className="pt-4">
                  <p className="text-xs text-muted-foreground mb-3">
                    Subscribe to our newsletter
                  </p>

                  <form onSubmit={handleSubscribe} className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your email"
                      required
                      className="flex-1 h-10 px-4 rounded-lg bg-primary/80 border border-primary-light text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
                    />

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="h-10 px-4 bg-accent text-white rounded-lg hover:bg-accent-hover transition-all hover:shadow-lg hover:shadow-orange-500/20 text-sm font-medium whitespace-nowrap disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting ? "Joining..." : "Join"}
                    </button>
                  </form>

                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-sm text-muted-foreground">
                &copy; {CURRENT_YEAR} College Launcher. All rights reserved.
                {" | "}
                <Link
                  href="https://www.royaldeveloper.in/"
                  target="_blank" rel="noopener noreferrer"
                  className="hover:text-accent transition-colors"
                >
                  Royal Developer
                </Link>
              </p>

              <div className="flex gap-6">
                <Link
                  href="/privacy"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  Privacy Policy
                </Link>

                <Link
                  href="/terms"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <ScrollToTop />
    </>
  );
}
