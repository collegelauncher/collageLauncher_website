"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/services/apiClient";
import { Flame, ArrowRight } from "lucide-react";

function getAdImgUrl(url?: string): string {
  if (!url || typeof url !== "string" || !url.trim()) return "";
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

export default function HeroTopAdBanner({ className = "" }: { className?: string }) {
  const [imgError, setImgError] = useState(false);

  const { data: generalData } = useQuery({
    queryKey: ["public-general-settings"],
    queryFn: async () => {
      try {
        const res = await apiClient.get("/public/settings/general");
        return res.data?.data;
      } catch (e) {
        return null;
      }
    }
  });

  const adImg = generalData?.heroTopAdImg;
  const adUrl = generalData?.heroTopAdUrl || "/colleges";

  return (
    <div className={`w-full mb-3 rounded-xl sm:rounded-2xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-slate-900 ${className}`}>
      <Link href={adUrl} className="block w-full group relative overflow-hidden">
        {adImg && !imgError ? (
          <div className="w-full relative flex items-center justify-center overflow-hidden h-[80px] sm:h-[105px] md:h-[120px]">
            <img
              src={getAdImgUrl(adImg)}
              alt="Hero Top Ad"
              className="w-full h-full object-cover group-hover:scale-[1.008] transition-transform duration-300"
              onError={() => setImgError(true)}
            />
          </div>
        ) : (
          <div className="w-full min-h-[75px] sm:min-h-[95px] bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 flex flex-wrap sm:flex-nowrap items-center justify-between px-3 sm:px-6 py-2.5 sm:py-3 text-white relative gap-2">
            <div className="flex items-center gap-2.5 sm:gap-3 z-10">
              <div className="h-8 w-8 sm:h-11 sm:w-11 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center flex-shrink-0">
                <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="bg-amber-400 text-slate-950 font-black text-[9px] sm:text-xs px-2 py-0.5 rounded-full uppercase tracking-wider">
                    ADMISSION 2026
                  </span>
                  <span className="text-amber-300 text-[11px] sm:text-xs font-semibold hidden sm:inline">Special University Offers</span>
                </div>
                <h3 className="text-white font-black text-xs sm:text-base md:text-lg leading-snug mt-0.5">
                  Explore Top Ranked Engineering, Medical & Management Colleges
                </h3>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-amber-400 hover:scale-95 text-slate-950 font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm transition-all shadow-lg flex-shrink-0 z-10 ml-auto sm:ml-0">
              <span>Apply Now</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
        )}
      </Link>
    </div>
  );
}
