"use client";

import { Suspense } from "react";
import { CollegesContent } from "@/features/colleges/components/CollegesContent";

export default function ClientPage({ city }: { city: string }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-border border-t-primary" />
            <p className="text-sm font-medium text-muted-foreground animate-pulse">
              Finding best colleges in {city}...
            </p>
          </div>
        </div>
      }
    >
      <CollegesContent cityOverride={city} />
    </Suspense>
  );
}
