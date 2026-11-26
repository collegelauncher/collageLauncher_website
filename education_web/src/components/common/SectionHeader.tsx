"use client";

import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  showControls?: boolean;
}

export function SectionHeader({ title, subtitle, showControls = false }: SectionHeaderProps) {
  const scrollContainer = (direction: "left" | "right") => {
    const container = document.getElementById(`section-${title.toLowerCase().replace(/\s/g, '-')}`);
    if (container) {
      const scrollAmount = direction === "left" ? -400 : 400;
      container.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <div className="mb-12 flex items-end justify-between">
      <div>
        <h2 className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-3 text-muted-foreground">{subtitle}</p>}
      </div>
      
      {showControls && (
        <div className="hidden md:flex gap-2">
          <button
            onClick={() => scrollContainer("left")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background shadow-md hover:bg-secondary transition-colors"
            aria-label="Scroll left"
          >
            <ArrowRight className="h-5 w-5 rotate-180 text-muted-foreground" />
          </button>
          <button
            onClick={() => scrollContainer("right")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background shadow-md hover:bg-secondary transition-colors"
            aria-label="Scroll right"
          >
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
      )}
    </div>
  );
}
