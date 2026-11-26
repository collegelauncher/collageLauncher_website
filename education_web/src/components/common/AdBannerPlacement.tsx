"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, ArrowUpRight } from "lucide-react";

export interface AdPlacementData {
  id: string;
  page: "colleges" | "courses" | "all";
  position: "top" | "sidebar" | "central";
  title: string;
  subtitle?: string;
  imageUrl: string;
  targetUrl: string;
  badge?: string;
  ctaText?: string;
}

interface AdBannerPlacementProps {
  page: "colleges" | "courses";
  position: "top" | "sidebar" | "central";
  className?: string;
}

export default function AdBannerPlacement({
  page,
  position,
  className = "",
}: AdBannerPlacementProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["ad-placement", page, position],
    queryFn: async () => {
      const res = await fetch(`/api/ads?page=${page}&position=${position}`);
      if (!res.ok) throw new Error("Failed to fetch ads");
      const json = await res.json();
      return json.ad as AdPlacementData;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });

  if (isLoading) {
    return (
      <div
        className={`w-full animate-pulse rounded-2xl bg-muted/40 border border-border/50 ${
          position === "top"
            ? "h-[100px] sm:h-[120px]"
            : position === "sidebar"
            ? "h-[280px]"
            : "h-[120px] sm:h-[150px]"
        } ${className}`}
      />
    );
  }

  const ad = data;
  if (!ad) return null;

  const fallbackSrc = position === "sidebar" ? "/right_ads.jpg" : "/ads_banner.jpg";
  const finalImgSrc = imgFailed ? fallbackSrc : (ad.imageUrl || fallbackSrc);

  /* ─────────────────────────────────────────────────────────────
     1. TOP BANNER PLACEHOLDER
  ───────────────────────────────────────────────────────────── */
  if (position === "top") {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow group ${className}`}
      >
        <Link href={ad.targetUrl || "/colleges"} className="block w-full">
          <div className="relative w-full h-[95px] sm:h-[125px] md:h-[140px] overflow-hidden bg-slate-900/5 dark:bg-white/5">
            <img
              src={finalImgSrc}
              alt={ad.title}
              loading="lazy"
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.01]"
              onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                setImgFailed(true);
                target.src = fallbackSrc;
              }}
            />
            {/* Sponsored Tag */}
            <div className="absolute top-2.5 left-3 z-10 flex items-center gap-1.5 bg-yellow-400 text-slate-950 text-[10px] sm:text-xs font-black px-2.5 py-0.5 rounded-full shadow-sm pointer-events-none tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-950 inline-block" />
              {ad.badge || "SPONSORED"}
            </div>

            {/* Subtle Gradient CTA Strip on bottom right */}
            <div className="absolute bottom-2.5 right-3 z-10 hidden sm:flex items-center gap-1.5 bg-slate-950/80 hover:bg-slate-950 text-white text-xs font-bold px-3 py-1.5 rounded-xl backdrop-blur-sm transition-all shadow-md">
              <span>{ad.ctaText || "Apply Now"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </Link>
      </div>
    );
  }

  /* ─────────────────────────────────────────────────────────────
     2. SIDEBAR AD PLACEHOLDER (Fits standard 280px sidebar)
  ───────────────────────────────────────────────────────────── */
  if (position === "sidebar") {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between group ${className}`}
      >
        <Link href={ad.targetUrl || "/apply"} className="block w-full">
          <div className="relative w-full h-[240px] sm:h-[280px] overflow-hidden bg-gradient-to-b from-primary-topbar to-primary">
            {/* Sponsored Tag */}
            <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5 bg-yellow-400 text-black text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm pointer-events-none">
              <span className="w-1.5 h-1.5 rounded-full bg-black/60 inline-block" />
              {ad.badge || "SPONSORED"}
            </div>

            <img
              src={finalImgSrc}
              alt={ad.title}
              loading="lazy"
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
              onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                setImgFailed(true);
                target.src = fallbackSrc;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />

            {/* Bottom text info */}
            <div className="absolute bottom-3 left-3 right-3 z-10">
              <p className="text-white text-xs font-bold line-clamp-1 mb-1">
                {ad.title}
              </p>
              <div className="w-full bg-accent hover:bg-accent-hover text-white text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 shadow transition-all">
                <span>{ad.ctaText || "Learn More"}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </Link>
      </div>
    );
  }

  /* ─────────────────────────────────────────────────────────────
     3. CENTRAL SECTION PLACEHOLDER (In-feed among Cards)
  ───────────────────────────────────────────────────────────── */
  return (
    <div
      className={`relative w-full my-4 overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow group ${className}`}
    >
      <Link href={ad.targetUrl || "/colleges"} className="block w-full">
        <div className="relative w-full h-[110px] sm:h-[140px] md:h-[160px] overflow-hidden bg-slate-900/5 dark:bg-white/5">
          <img
            src={finalImgSrc}
            alt={ad.title}
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.01]"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              setImgFailed(true);
              target.src = fallbackSrc;
            }}
          />
          {/* Badge */}
          <div className="absolute top-2.5 left-3 z-10 flex items-center gap-1.5 bg-yellow-400 text-slate-950 text-[10px] sm:text-xs font-black px-2.5 py-0.5 rounded-full shadow-sm pointer-events-none tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-950 inline-block" />
            {ad.badge || "FEATURED"}
          </div>

          {/* CTA Button */}
          <div className="absolute bottom-2.5 right-3 z-10 hidden sm:flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl shadow-md transition-all">
            <span>{ad.ctaText || "Explore Now"}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </Link>
    </div>
  );
}
