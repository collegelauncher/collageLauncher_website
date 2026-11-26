"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { settingsService } from "@/services/settings.service";

interface AdsBannerProps {
  slot?: "home" | "home2" | "college";
  className?: string;
}

function getAdImgUrl(url?: string): string {
  if (!url || typeof url !== "string" || !url.trim()) return "/ads_banner.jpg";
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) return trimmed;
  if (trimmed.startsWith("/uploads/") || trimmed.startsWith("uploads/")) {
    const backendBase = (
      process.env.NEXT_PUBLIC_API_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://lightseagreen-deer-821963.hostingersite.com/api"
        : "http://localhost:5000/api")
    ).replace(/\/api\/?$/, "");
    return backendBase + (trimmed.startsWith("/") ? "" : "/") + trimmed;
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export default function AdsBanner({ slot = "home", className = "" }: AdsBannerProps) {
  const { data: settings } = useQuery({
    queryKey: ["public-general-settings"],
    queryFn: settingsService.getGeneralSettings,
  });

  const rawImg = slot === "college"
    ? settings?.collegeHorizontalAdImg
    : slot === "home2"
    ? settings?.homeHorizontalAdImg2
    : settings?.homeHorizontalAdImg;

  const adImg = (rawImg && typeof rawImg === "string" && rawImg.trim() !== "") ? rawImg : "/ads_banner.jpg";

  const rawUrl = slot === "college"
    ? settings?.collegeHorizontalAdUrl
    : slot === "home2"
    ? settings?.homeHorizontalAdUrl2
    : settings?.homeHorizontalAdUrl;

  const adUrl = (rawUrl && typeof rawUrl === "string" && rawUrl.trim() !== "") ? rawUrl : "/colleges";

  if (!adImg || adImg.trim() === "") {
    return null;
  }

  const finalImgSrc = getAdImgUrl(adImg);

  const ImageComponent = (
    <div className="relative w-full h-[90px] sm:h-[130px] md:h-[180px] lg:h-[350px] xl:h-[420px] overflow-hidden rounded-2xl border border-border shadow-md bg-slate-900/5 dark:bg-white/5">
      <img
        src={finalImgSrc}
        alt="Advertisement Banner"
        loading="lazy" decoding="async" className="w-full h-full object-cover rounded-2xl transition-transform duration-300 hover:scale-[1.008]"
        onError={(e) => {
          const target = e.currentTarget;
          if (target.src !== window.location.origin + "/ads_banner.jpg") {
            target.src = "/ads_banner.jpg";
          }
        }}
      />
    </div>
  );

  return (
    <section className={`w-full px-2 md:px-0 lg:px-0 my-4 sm:my-6 ${className}`}>
      {adUrl ? (
        <Link href={adUrl} className="block cursor-pointer group">
          {ImageComponent}
        </Link>
      ) : (
        ImageComponent
      )}
    </section>
  );
}
