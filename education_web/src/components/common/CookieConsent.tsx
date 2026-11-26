"use client";

import { useState, useEffect } from "react";
import { X, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent-accepted");
    if (!consent) {
      // Show with a slight delay for better UX
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookie-consent-accepted", "true");
    setIsVisible(false);
  };

  const handleDecline = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-[99999] animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="bg-background/95 backdrop-blur-md border border-border rounded-2xl shadow-xl p-5 flex flex-col gap-4 relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-start gap-3">
          <div className="p-2 bg-primary/10 text-primary rounded-xl shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm text-foreground flex items-center justify-between">
              Cookie & Privacy Consent
              <button 
                onClick={handleDecline}
                className="text-muted-foreground hover:text-foreground p-0.5 rounded-lg transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </h4>
            <p className="text-muted-foreground text-xs mt-1.5 leading-relaxed">
              We use cookies to optimize your browsing experience, analyze site traffic, and personalize recommendations. By clicking "Accept", you consent to our use of cookies and agree to our{" "}
              <Link href="/privacy" className="text-primary hover:underline font-semibold">
                Privacy Policy
              </Link>.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border pt-3">
          <button
            onClick={handleDecline}
            className="px-3.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground bg-secondary hover:bg-secondary/80 rounded-lg transition-all"
          >
            Decline
          </button>
          <button
            onClick={handleAccept}
            className="px-4 py-1.5 text-xs font-bold text-white bg-primary hover:bg-primary-hover rounded-lg transition-all hover:shadow-md hover:shadow-primary/10 active:scale-95 cursor-pointer"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
