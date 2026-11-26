"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  highlightWord?: string;
  alignment?: "left" | "center";
  className?: string;
  showControls?: boolean;
  showBadge?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
}

export function SectionHeading({
  title,
  subtitle,
  highlightWord,
  alignment = "left",
  className = "",
  showControls = false,
  showBadge = true,
  onPrev,
  onNext,
}: SectionHeadingProps) {
  const textAlignment = alignment === "center" ? "text-center" : "text-left";

  const titleContent = highlightWord ? (
    <>
      {title.split(highlightWord)[0]}
      <span className="text-primary">{highlightWord}</span>
      {title.split(highlightWord)[1]}
    </>
  ) : title;

  return (
    <div className={`flex flex-col items-start gap-4 ${alignment === "center" ? "sm:items-center sm:text-center" : ""} ${className}`}>
      {showBadge && (
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="text-sm font-semibold text-primary">Featured</span>
        </div>
      )}
      <div className={`flex flex-col gap-2 ${alignment === "center" ? "items-center" : "items-start"}`}>
        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {titleContent}
        </h2>
        {subtitle && (
          <p className="mt-1 max-w-2xl text-lg text-muted-foreground">{subtitle}</p>
        )}
      </div>

      {showControls && (
        <div className="flex gap-2">
          <button
            onClick={onPrev}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background shadow-md transition-all hover:border-primary/30 hover:shadow-lg"
          >
            <ChevronLeft className="h-5 w-5 text-muted-foreground" />
          </button>
          <button
            onClick={onNext}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background shadow-md transition-all hover:border-primary/30 hover:shadow-lg"
          >
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
      )}
    </div>
  );
}

interface ScrollControlsProps {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  scrollAmount?: number;
}

export function ScrollControls({ scrollRef, scrollAmount = 320 }: ScrollControlsProps) {
  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: direction === "left" ? -scrollAmount : scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={() => scroll("left")}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background shadow-md transition-all hover:border-primary/30 hover:shadow-lg"
      >
        <ChevronLeft className="h-5 w-5 text-muted-foreground" />
      </button>
      <button
        onClick={() => scroll("right")}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background shadow-md transition-all hover:border-primary/30 hover:shadow-lg"
      >
        <ChevronRight className="h-5 w-5 text-muted-foreground" />
      </button>
    </div>
  );
}
