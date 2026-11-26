"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { MapPin, Users, BookOpen, Star } from "lucide-react";
import { ApplyButton } from "@/features/apply/components/ApplyButton";
import { useColleges } from "@/features/colleges/hooks/useColleges";

const TABS = ["Top Rated", "Popular", "New"] as const;

function CollegeCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-background overflow-hidden">
      <div className="aspect-[16/10] bg-muted animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="h-4 w-3/4 bg-muted rounded animate-pulse" />
        <div className="h-3 w-1/2 bg-muted rounded animate-pulse" />
        <div className="h-3 w-1/3 bg-muted rounded animate-pulse" />
        <div className="flex gap-2 mt-4">
          <div className="h-8 flex-1 bg-muted rounded animate-pulse" />
          <div className="h-8 w-20 bg-muted rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export function Colleges() {
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>("Top Rated");
  const { colleges, isLoading } = useColleges();

  const collegesList = useMemo(() => {
    if (!colleges.length) return [];
    const copy = [...colleges];
    if (activeTab === "Top Rated") {
      return copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 4);
    }
    if (activeTab === "Popular") {
      return copy.sort((a, b) => (b.students ?? 0) - (a.students ?? 0)).slice(0, 4);
    }
    // New → sort by founded year descending
    return copy.sort((a, b) => (b.founded ?? 0) - (a.founded ?? 0)).slice(0, 4);
  }, [colleges, activeTab]);

  return (
    <section className="bg-background py-12 md:py-16">
      <div className="container mx-auto px-6">
        <SectionHeader
          subtitle="Featured Institutions"
          title="Top Colleges You Can Apply To"
          buttonText="View All Colleges"
          buttonLink="/colleges"
          className="mb-6 md:mb-8"
        />

        <div className="mb-6 md:mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex gap-2">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-all",
                  activeTab === tab
                    ? "bg-primary text-white"
                    : "border border-border bg-background text-muted-foreground hover:border-primary hover:text-primary"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <CollegeCardSkeleton key={i} />)
            : collegesList.map((college) => (
              <div
                key={college._id ?? college.id}
                className="group rounded-xl border border-border bg-background transition-all hover:border-primary/30 hover:shadow-md overflow-hidden"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={college.image || "/placeholder.jpg"}
                    alt={college.name}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute right-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-foreground flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    {(college.rating ?? 0).toFixed(1)}
                  </div>
                  <div className="absolute left-3 top-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-medium",
                        college.type === "Public"
                          ? "bg-primary-500 text-white"
                          : "bg-purple-500 text-white"
                      )}
                    >
                      {college.type}
                    </span>
                  </div>
                </div>
                <div className="p-4 md:p-5">
                  <h3 className="mb-2 text-base md:text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                    {college.name}
                  </h3>
                  <p className="mb-3 md:mb-4 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {college.city
                      ? `${college.city}${college.state ? `, ${college.state}` : ""}`
                      : college.location}
                  </p>
                  <div className="flex items-center gap-3 md:gap-4 text-xs md:text-sm text-muted-foreground mb-3 md:mb-4">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {(college.students ?? 0).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-4 w-4" />
                      {college.courses} Courses
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/colleges/${college.slug}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full text-sm">
                        View Details
                      </Button>
                    </Link>
                    <ApplyButton college={college} size="sm" variant="primary" />
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
