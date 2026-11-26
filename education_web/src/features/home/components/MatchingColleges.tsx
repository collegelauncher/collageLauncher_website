"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Star, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { collegeService } from "@/services/college.service";
import { ApplyButton } from "@/features/apply/components/ApplyButton";
import { CollegeCompareButton } from "@/features/colleges/components/CollegeCompare";
import { getCollegeBannerImage } from "@/utils/collegeImage";

interface MappedCollege {
  id: number;
  slug: string;
  name: string;
  location: string;
  type: string;
  badge: string;
  badgeColor: string;
  rating: number;
  reviews: number;
  image: string;
  logo: string;
  matchScore?: number;
  reasons?: string[];
}

function CollegeCardSkeleton() {
  return (
    <div className="w-[280px] sm:w-[320px] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] flex-shrink-0 bg-background rounded-xl border overflow-hidden flex flex-col h-[380px] animate-pulse">
      <div className="w-full h-[160px] bg-muted" />
      <div className="p-5 flex-1 flex flex-col gap-3">
        <div className="h-4 w-3/4 bg-muted rounded animate-pulse" />
        <div className="h-3 w-1/2 bg-muted rounded animate-pulse" />
        <div className="h-3 w-1/4 bg-muted rounded animate-pulse" />
        <div className="h-10 w-full bg-muted rounded mt-auto animate-pulse" />
      </div>
    </div>
  );
}

export function MatchingColleges() {
  const { isAuthenticated } = useAuth();
  const [sortBy, setSortBy] = useState("popularity");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const { data: recsRes, isLoading: isRecsLoading } = useQuery({
    queryKey: ["matching-colleges-ai"],
    queryFn: () => collegeService.getAIRecommendations(),
    enabled: isAuthenticated,
  });

  const { data: publicRes, isLoading: isPublicLoading } = useQuery({
    queryKey: ["matching-colleges-fallback"],
    queryFn: () => collegeService.getColleges({ limit: 8 }),
    enabled: !isAuthenticated || !recsRes?.data?.recommendations?.length,
  });

  const isLoading = isAuthenticated ? isRecsLoading : isPublicLoading;

  const safeId = (raw: any): number => {
    const str = String(raw ?? "");
    const hex = str.replace(/[^0-9a-fA-F]/g, "").slice(-8);
    const parsed = parseInt(hex, 16);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  let displayColleges: MappedCollege[] = [];

  if (isAuthenticated && recsRes?.data?.recommendations?.length > 0) {
    displayColleges = recsRes.data.recommendations.map((r: any) => {
      const coll = r.college;
      const typeLabel = coll.type === "public" || coll.type === "government" ? "Public" : "Private";
      const badgeColor =
        coll.type === "public" || coll.type === "government"
          ? "bg-accent-light text-accent-hover"
          : "bg-green-100 text-green-600";
      const locParts = [coll.location?.city, coll.location?.state].filter(Boolean);
      const location = locParts.join(", ") || coll.location?.street || "India";
      const rawImage = getCollegeBannerImage(coll);
      const rawLogo = coll.logo && coll.logo.trim() !== ""
        ? coll.logo
        : `https://placehold.co/80x80/1a2340/ffffff?text=${encodeURIComponent((coll.name || "C").charAt(0))}`;

      return {
        id: safeId(coll._id),
        slug: coll.slug || coll.name.toLowerCase().replace(/\s+/g, "-"),
        name: coll.name,
        location,
        type: typeLabel,
        badge: typeLabel,
        badgeColor,
        rating: coll.overallRating || 4.0,
        reviews: coll.reviews?.length || 0,
        image: rawImage,
        logo: rawLogo,
        matchScore: r.matchScore,
        reasons: r.reasons || []
      };
    });
  } else if (publicRes?.data?.data?.length > 0) {
    displayColleges = publicRes.data.data.map((coll: any) => {
      const typeLabel = coll.type === "public" || coll.type === "government" ? "Public" : "Private";
      const badgeColor =
        coll.type === "public" || coll.type === "government"
          ? "bg-accent-light text-accent-hover"
          : "bg-green-100 text-green-600";
      const locParts = [coll.location?.city, coll.location?.state].filter(Boolean);
      const location = locParts.join(", ") || coll.location?.street || "India";
      const rawImage = getCollegeBannerImage(coll);
      const rawLogo = coll.logo && coll.logo.trim() !== ""
        ? coll.logo
        : `https://placehold.co/80x80/1a2340/ffffff?text=${encodeURIComponent((coll.name || "C").charAt(0))}`;

      return {
        id: safeId(coll._id),
        slug: coll.slug || coll.name.toLowerCase().replace(/\s+/g, "-"),
        name: coll.name,
        location,
        type: typeLabel,
        badge: typeLabel,
        badgeColor,
        rating: coll.overallRating || 4.0,
        reviews: coll.reviews?.length || 0,
        image: rawImage,
        logo: rawLogo
      };
    });
  }

  // Sort displayColleges
  if (sortBy === "rating") {
    displayColleges.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === "match") {
    displayColleges.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
  }

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 5);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 5);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [displayColleges]);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.clientWidth * 0.75;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="py-12 bg-background">
      <div className="container mx-auto px-6 custom-padding md:px-0">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              {isAuthenticated ? "Colleges Matching Your Preferences" : "Explore Popular Colleges"}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              {isAuthenticated
                ? "Tailored recommendations powered by your preferences"
                : "Explore popular colleges matching search criteria"}
            </p>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-sm border border-border rounded-lg px-4 py-2 text-muted-foreground bg-secondary"
          >
            <option value="popularity">Sort by: Popularity</option>
            <option value="rating">Sort by: Rating</option>
            {isAuthenticated && <option value="match">Sort by: Match Score</option>}
          </select>
        </div>

        {/* Premium banner for guest users */}
        {!isAuthenticated && (
          <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-blue-900/10 via-indigo-900/10 to-purple-900/10 border border-indigo-500/20 backdrop-blur-md flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="text-base font-bold text-foreground">Want personalized recommendations?</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Complete your academic profile and preferences to find colleges tailored to your budget, course interests, and target locations.
              </p>
            </div>
            <Link
              href="/login?redirect=/"
              className="px-5 py-2.5 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent-hover transition-all duration-300 shadow-md hover:shadow-lg whitespace-nowrap active:scale-95"
            >
              Log In &amp; Customize Matches
            </Link>
          </div>
        )}

        {/* Carousel Grid */}
        {isLoading ? (
          <div className="flex gap-4 md:gap-6 overflow-x-auto no-scrollbar py-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <CollegeCardSkeleton key={idx} />
            ))}
          </div>
        ) : (
          <div className="relative group px-1">
            {/* Left Navigation Arrow */}
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              aria-label="Previous colleges"
              className={`absolute -left-3 md:-left-5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white text-slate-800 border border-slate-200 shadow-xl flex items-center justify-center hover:bg-accent hover:text-white hover:border-accent transition-all duration-300 ${!canScrollLeft
                  ? "opacity-0 pointer-events-none cursor-default"
                  : "opacity-100 hover:scale-110 active:scale-95 cursor-pointer"
                }`}
            >
              <ChevronLeft className="w-6 h-6 text-current stroke-[2.5]" />
            </button>

            {/* Right Navigation Arrow */}
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              aria-label="Next colleges"
              className={`absolute -right-3 md:-right-5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white text-slate-800 border border-slate-200 shadow-xl flex items-center justify-center hover:bg-accent hover:text-white hover:border-accent transition-all duration-300 ${!canScrollRight
                  ? "opacity-0 pointer-events-none cursor-default"
                  : "opacity-100 hover:scale-110 active:scale-95 cursor-pointer"
                }`}
            >
              <ChevronRight className="w-6 h-6 text-current stroke-[2.5]" />
            </button>

            {/* Scroll Track */}
            <div
              ref={scrollContainerRef}
              onScroll={checkScroll}
              className="flex gap-4 md:gap-6 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory py-2"
            >
              {displayColleges.map((college) => (
                <div
                  key={college.id}
                  className="w-[280px] sm:w-[320px] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] flex-shrink-0 snap-start h-auto"
                >
                  <CollegeCardFull college={college} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}


function CollegeCardFull({ college }: { college: MappedCollege }) {
  const fullCollege = {
    id: college.id,
    slug: college.slug,
    name: college.name,
    description: `${college.name} is a premier institution located in ${college.location}.`,
    location: college.location,
    city: college.location.split(",")[0] || "",
    state: college.location.split(",")[1]?.trim() || "",
    country: "India",
    type: college.badge.includes("Private") ? "Private" as const : "Public" as const,
    category: "Engineering",
    founded: 1900,
    students: 0,
    internationalStudents: 0,
    courses: 0,
    rating: college.rating,
    ranking: 0,
    reviews: college.reviews,
    facilities: [],
    highlights: [],
    admissionRequirements: [],
    applicationDeadline: "",
    tuitionFee: { domestic: "", international: "" },
    image: college.image,
    shortDescription: `${college.name} is a premier institution.`,
  };

  return (
    <div className="h-full flex flex-col bg-background rounded-xl shadow-md hover:shadow-lg transition overflow-hidden border relative">
      {/* Image */}
      <div className="relative h-[160px]">
        <img
          src={college.image}
          alt={college.name}
          loading="lazy" decoding="async" className="w-full h-full object-cover"
        />
        {/* Match Percentage overlay */}
        {college.matchScore !== undefined && (
          <div className="absolute top-3 right-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-[11px] font-extrabold px-3 py-1.5 rounded-full shadow-lg backdrop-blur-sm flex items-center gap-1 border border-white/20">
            <span>🔥</span>
            <span>{college.matchScore}% Match</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <Link href={`/colleges/${college.slug}`}>
          <h3 className="font-semibold text-foreground hover:text-accent transition line-clamp-1">
            {college.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
          <MapPin className="w-3.5 h-3.5 text-muted-foreground/70 flex-shrink-0" />
          <span className="line-clamp-1">{college.location}</span>
        </div>

        <p className={`${college.badgeColor} text-[10px] px-1.5 py-0.5 rounded-md mt-2 inline-block w-fit font-bold`}>
          {college.badge}
        </p>

        {/* Matching reasons details */}
        {college.reasons && college.reasons.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {college.reasons.map((reason, idx) => (
              <span
                key={idx}
                className="bg-indigo-50/80 dark:bg-indigo-950/40 text-[9px] text-indigo-600 dark:text-indigo-400 font-bold px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-900/30"
              >
                ✓ {reason}
              </span>
            ))}
          </div>
        )}

        {/* Rating */}
        <div className="flex items-center gap-1 mt-3">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-400" />
          <span className="text-sm font-semibold">
            {college.rating.toFixed(1)}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-auto pt-4 flex gap-2">
          <ApplyButton
            college={fullCollege}
            className="flex-1 !h-[42px] !rounded-xl !bg-[#0c1544] hover:!bg-[#121d57] !text-white !font-medium !text-sm !shadow-none border-0"
          />

          <CollegeCompareButton
            college={fullCollege}
            className="flex-1 !h-[42px] !rounded-xl !bg-[#0c1544] hover:!bg-[#121d57] !text-white !font-medium !text-sm !shadow-none border-0 !flex !items-center !justify-center"
          >
            Compare
          </CollegeCompareButton>
        </div>
      </div>
    </div>
  );
}

