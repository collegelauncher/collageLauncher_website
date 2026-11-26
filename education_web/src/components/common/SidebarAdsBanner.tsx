"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { settingsService } from "@/services/settings.service";
import { ChevronRight } from "lucide-react";

interface SidebarAdsBannerProps {
  slot?: "home" | "college";
  compact?: boolean;
  className?: string;
}

function getAdImgUrl(url?: string): string {
  if (!url || typeof url !== "string" || !url.trim()) return "/right_ads.jpg";
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) return trimmed;
  if (trimmed.startsWith("/uploads/") || trimmed.startsWith("uploads/")) {
    const backendBase = (
      process.env.NEXT_PUBLIC_API_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://lightseagreen-deer-821963.hostingersite.com/api"
        : "http://localhost:5000/api")
    ).replace(new RegExp("/api/?$"), "");
    return backendBase + (trimmed.startsWith("/") ? "" : "/") + trimmed;
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export default function SidebarAdsBanner({ slot = "home", compact = false, className = "" }: SidebarAdsBannerProps) {
  const { data: settings } = useQuery({
    queryKey: ["public-general-settings"],
    queryFn: settingsService.getGeneralSettings,
  });

  const rawImg = slot === "college"
    ? settings?.collegeSidebarAdImg
    : settings?.homeSidebarAdImg;

  const adImg = (rawImg && typeof rawImg === "string" && rawImg.trim() !== "") ? rawImg : "/right_ads.jpg";

  const rawUrl = slot === "college"
    ? settings?.collegeSidebarAdUrl
    : settings?.homeSidebarAdUrl;

  const adUrl = (rawUrl && typeof rawUrl === "string" && rawUrl.trim() !== "") ? rawUrl : "/colleges";

  const finalImgSrc = getAdImgUrl(adImg);

  return (
    <aside className={`w-full h-full flex flex-col ${className}`}>
      <div className={`relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl bg-gradient-to-b from-primary-topbar to-primary h-full ${compact ? 'min-h-[220px]' : 'min-h-[480px] sm:min-h-[520px] lg:min-h-[550px]'} flex flex-col justify-between`}>
        {/* Sponsored Tag */}
        <div className={`absolute top-3 left-3 z-20 flex items-center gap-1.5 bg-yellow-400/95 text-black ${compact ? 'text-[9px] px-2 py-0.5' : 'text-[10px] sm:text-xs px-2.5 py-1'} font-bold rounded-full shadow-md backdrop-blur-sm pointer-events-none`}>
          <span className="w-1.5 h-1.5 rounded-full bg-black/40 inline-block" />
          Sponsored
        </div>

        {/* Decorative top glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-400/20 rounded-full blur-2xl z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/10 rounded-full blur-2xl z-10 pointer-events-none" />

        {/* Image fills full height */}
        <div className="relative w-full flex-1 min-h-[180px] overflow-hidden">
          <img
            src={finalImgSrc}
            alt="Advertisement"
            className="w-full h-full object-cover object-center absolute inset-0"
            onError={(e) => {
              const target = e.currentTarget;
              if (target.src !== window.location.origin + "/right_ads.jpg") {
                target.src = "/right_ads.jpg";
              }
            }}
          />
          {/* Bottom overlay gradient for premium depth */}
          <div className="absolute inset-0 bg-gradient-to-t from-primary-topbar/80 via-transparent to-transparent z-10" />
        </div>

        {/* Bottom CTA strip */}
        <div className={`relative z-20 w-full p-3 sm:p-4 mt-auto`}>
          {adUrl ? (
            <Link href={adUrl} className="block w-full">
              <button className={`w-full bg-accent hover:bg-accent-hover active:scale-95 transition-all text-white font-semibold ${compact ? 'py-1.5 text-xs' : 'py-2.5 text-xs sm:text-sm'} rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer`}>
                <span>Learn More</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </Link>
          ) : (
            <button className={`w-full bg-accent hover:bg-accent-hover active:scale-95 transition-all text-white font-semibold ${compact ? 'py-1.5 text-xs' : 'py-2.5 text-xs sm:text-sm'} rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-default`}>
              <span>Learn More</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
