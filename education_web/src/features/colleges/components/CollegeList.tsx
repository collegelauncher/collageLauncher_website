import React from "react";
import { GraduationCap } from "lucide-react";
import CollegeCardExtended from "@/components/shared/CollegeCardExtended";
import { Button } from "@/components/ui/Button";
import { College } from "@/types";
import AdBannerPlacement from "@/components/common/AdBannerPlacement";

interface CollegeListProps {
  colleges: College[];
  viewMode: "grid" | "list";
  onClearFilters: () => void;
}

export default function CollegeList({ colleges, viewMode, onClearFilters }: CollegeListProps) {
  if (colleges.length === 0) {
    return (
      <div className="bg-background rounded-3xl p-16 text-center shadow-sm border border-border">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-secondary mb-6">
          <GraduationCap className="h-10 w-10 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">No colleges match your filters</h3>
        <p className="text-muted-foreground mb-8 max-w-sm mx-auto text-sm">
          We couldn't find any institutions that match your current selection. Try clearing some filters.
        </p>
        <Button onClick={onClearFilters} className="rounded-full px-8">Clear All Filters</Button>
      </div>
    );
  }

  return (
    <div className={viewMode === "grid" ? "grid gap-6 grid-cols-1 md:grid-cols-2" : "flex flex-col gap-6"}>
      {colleges.map((college, index) => (
        <React.Fragment key={college.id}>
          <CollegeCardExtended college={college} viewMode={viewMode} />
          {index === 3 && (
            <div className={viewMode === "grid" ? "col-span-full" : "w-full"}>
              <AdBannerPlacement page="colleges" position="central" />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

