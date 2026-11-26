// components/ui/ScrollToTop.tsx
"use client";

import { useState, useEffect } from "react";
import { ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function ScrollToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => setVisible(window.scrollY > 300);
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <button
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className={cn(
                "fixed bottom-8 right-6 z-[9999]",
                "w-11 h-11 rounded-full",
                "bg-accent text-white shadow-lg shadow-orange-500/30",
                "flex items-center justify-center",
                "transition-all duration-300 ease-in-out",
                "hover:bg-accent-hover hover:shadow-xl hover:shadow-orange-500/40 hover:-translate-y-1",
                "active:scale-95",
                visible
                    ? "opacity-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 translate-y-6 pointer-events-none"
            )}
        >
            <ChevronUp className="h-5 w-5 stroke-[2.5]" />
        </button>
    );
}
