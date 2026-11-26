"use client";

import { useEffect } from "react";
import { ExternalLink, RefreshCw, LayoutDashboard } from "lucide-react";

export default function TrackApplicationPage() {
  const DASHBOARD_URL = "https://peru-lapwing-652741.hostingersite.com/";

  useEffect(() => {
    // Automatically redirect to the student dashboard
    if (typeof window !== "undefined") {
      window.location.href = DASHBOARD_URL;
    }
  }, [DASHBOARD_URL]);

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#FAF7F0] px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl border border-gray-100 text-center flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-5 text-[#f59e0b] shadow-sm">
          <RefreshCw className="h-8 w-8 animate-spin" />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Redirecting to Dashboard...
        </h1>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed max-w-xs">
          You are being redirected to your dashboard to track all your applications in real-time.
        </p>

        <a
          href={DASHBOARD_URL}
          className="mt-6 w-full flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#f59e0b] hover:bg-[#d97706] text-white font-bold text-sm tracking-wide transition-all shadow-md hover:shadow-lg active:scale-[0.99]"
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Go to Self Dashboard</span>
          <ExternalLink className="h-4 w-4 ml-1 opacity-80" />
        </a>

        <p className="mt-4 text-xs text-gray-400">
          If you are not redirected automatically, please click the button above.
        </p>
      </div>
    </div>
  );
}
