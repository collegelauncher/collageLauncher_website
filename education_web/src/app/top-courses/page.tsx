"use client";

import React, { useState, useMemo, useEffect, Suspense, useCallback, useContext } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import {
  Star, MapPin, Plus, ArrowRight, FileText, Check, GitCompare,
  BookOpen, Clock, Users, Building2
} from "lucide-react";
import { cn } from "@/lib/utils";

// Contexts & hooks
import { ApplicationContext } from "@/context/ApplicationContext";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { useCollegeCompare } from "@/features/colleges/components/CollegeCompare";
import { useCollegeFilters } from "@/features/colleges/hooks/useCollegeFilters";
import { mapCollegesToCourses } from "@/features/colleges/hooks/useApiCourses";
import { College } from "@/types";
import { collegeService } from "@/services/college.service";
import { getCollegeBannerImage, getCampusFallbackImage } from "@/utils/collegeImage";
import { getCourseSpecificImage } from "@/utils/courseImage";

// User components from colleges directory
import CollegeFilterSidebar from "@/features/colleges/components/CollegeFilterSidebar";
import CollegeToolbar from "@/features/colleges/components/CollegeToolbar";
import ActiveFilterTags from "@/features/colleges/components/ActiveFilterTags";
import MobileFilterDrawer from "@/features/colleges/components/MobileFilterDrawer";
import AdBannerPlacement from "@/components/common/AdBannerPlacement";

// ─── helpers from colleges/page.tsx ──────────────────────────────────────────

function formatFee(fees?: number): string {
  if (fees && fees > 0) {
    return `₹${fees.toLocaleString("en-IN")}/year`;
  }
  return "₹1,00,000/year";
}

function deriveCollegeCategory(coll: any): string {
  if (coll.category) return coll.category;

  const courseList = Array.isArray(coll.courses) ? coll.courses : [];
  if (courseList.length === 0) return "Engineering";

  for (const course of courseList) {
    const name = (course.name || "").toLowerCase();
    if (name.includes("engineer") || name.includes("technology") || name.includes("b.tech") || name.includes("btech") || name.includes("m.tech") || name.includes("mtech")) {
      return "Engineering";
    }
    if (name.includes("mba") || name.includes("management") || name.includes("business") || name.includes("bba") || name.includes("pgdm")) {
      return "Management";
    }
    if (name.includes("mbbs") || name.includes("medical") || name.includes("medicine") || name.includes("bds") || name.includes("dental") || name.includes("pharmacy") || name.includes("b.pharma") || name.includes("nursing")) {
      return "Medical";
    }
    if (name.includes("science") || name.includes("b.sc") || name.includes("bsc") || name.includes("m.sc") || name.includes("msc")) {
      return "Science";
    }
    if (name.includes("commerce") || name.includes("b.com") || name.includes("bcom") || name.includes("m.com") || name.includes("mcom") || name.includes("ca ") || name.includes("cs ")) {
      return "Commerce";
    }
    if (name.includes("computer") || name.includes("bca") || name.includes("mca") || name.includes("it ") || name.includes("information")) {
      return "Computer";
    }
    if (name.includes("law") || name.includes("llb") || name.includes("llm")) {
      return "Law";
    }
  }

  return "Engineering";
}

function mapBackendCollege(coll: any, index: number): any {
  const rawType = (coll.type || "").toLowerCase();
  const mappedType: "Public" | "Private" =
    rawType === "private" ? "Private" : "Public";

  const courseList: any[] = Array.isArray(coll.courses) ? coll.courses : [];
  const courseCount = courseList.length;

  const exams: string[] = Array.from(
    new Set(
      courseList.flatMap((cr) =>
        Array.isArray(cr.entranceExams) ? cr.entranceExams : []
      )
    )
  );

  const highlights: string[] = Array.from(
    new Set(
      courseList.flatMap((cr) =>
        Array.isArray(cr.highlights) ? cr.highlights : []
      )
    )
  );

  const allFees = courseList
    .map((cr) => cr.fees)
    .filter((f): f is number => typeof f === "number" && f > 0);
  const minFee = allFees.length > 0 ? Math.min(...allFees) : undefined;

  const hex = (coll._id ?? "").replace(/[^0-9a-fA-F]/g, "").slice(-8);
  const stableId = hex ? parseInt(hex, 16) : index + 1;

  return {
    id: stableId,
    dbId: coll._id,
    slug: coll.slug || (coll.name?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + (coll.establishedYear ? `-${coll.establishedYear}` : "")) || coll._id || "",
    name: coll.name ?? "Unknown College",
    description: coll.description || "",
    image: getCollegeBannerImage(coll),
    bannerImage: getCollegeBannerImage(coll),
    logo: coll.logo || "",
    location: coll.location?.street || "",
    city: coll.location?.city || "",
    state: coll.location?.state || "",
    country: coll.location?.country || "India",
    type: mappedType,
    category: deriveCollegeCategory(coll),
    apiCourses: courseList,
    founded: coll.establishedYear || 2000,
    students: coll.totalStudents || 0,
    internationalStudents: coll.internationalStudents || 0,
    courses: courseCount,
    rating: coll.overallRating || 4.0,
    ranking: coll.ranking || 999,
    reviews: coll.totalReviews || 0,
    facilities: Array.isArray(coll.facilities) ? coll.facilities : [],
    highlights,
    exams,
    admissionRequirements: [],
    applicationDeadline: "",
    tuitionFee: {
      domestic: formatFee(minFee),
      international: formatFee(
        minFee ? Math.round(minFee * 2) : undefined
      ),
    },
  };
}

// Resolve category-tailored educational image for courses (BTech, MBA, MCA, etc.)
function getCourseImage(course: any) {
  return getCourseSpecificImage(course, course.image);
}

function SkeletonCard() {
  return (
    <div className="bg-background rounded-2xl border border-border overflow-hidden h-full flex flex-col">
      <div className="aspect-[16/10] bg-muted animate-pulse" />
      <div className="p-5 space-y-3 flex-1">
        <div className="h-3 w-1/4 bg-muted rounded animate-pulse" />
        <div className="h-4 w-3/4 bg-muted rounded animate-pulse" />
        <div className="h-3 w-full bg-muted rounded animate-pulse mt-auto" />
        <div className="h-8 w-full bg-muted rounded animate-pulse" />
      </div>
    </div>
  );
}

// ─── Course Card Extended Component — Matches CollegeCardExtended exactly ────

interface CourseCardExtendedProps {
  course: any;
  viewMode?: "grid" | "list";
}

function CourseCardExtended({ course, viewMode = "grid" }: CourseCardExtendedProps) {
  const isList = viewMode === "list";
  const context = useContext(ApplicationContext);
  const { showToast } = useToast();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { toggleCollege, isSelected: isCompareSelected } = useCollegeCompare();

  const stableCollegeId = course.id.split("-")[0];
  
  const isInContext = isAuthenticated && context && context.draft.selectedColleges.includes(stableCollegeId);
  const [isApplied, setIsApplied] = useState(false);
  const isCompared = isCompareSelected(stableCollegeId);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsApplied(false);
      return;
    }
    if (typeof window === "undefined") return;
    const savedStr = window.localStorage.getItem("college_data");
    const saved = savedStr ? JSON.parse(savedStr) : [];
    const isSaved = saved.some((c: any) => c.id === stableCollegeId || c.slug === course.collegeSlug);
    setIsApplied(isSaved);
  }, [stableCollegeId, course.collegeSlug, isAuthenticated]);

  const handleApplyClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      showToast("Please login first to apply/add to cart.", "error");
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (typeof window === "undefined") return;

    const collegeData = {
      id: stableCollegeId,
      slug: course.collegeSlug || "",
      name: course.collegeName || "Unknown College",
      description: course.description || "",
      location: "",
      city: "",
      state: "",
      country: "India",
      type: "Private",
      category: course.category,
      founded: 2000,
      students: course.students || 1000,
      internationalStudents: 0,
      courses: 1,
      rating: course.rating || 4.0,
      ranking: 100,
      reviews: course.reviews || 0,
      facilities: [],
      highlights: [],
      admissionRequirements: [],
      applicationDeadline: "",
      tuitionFee: { domestic: `${course.price}/year`, international: "" },
      image: course.image || "/placeholder.jpg",
      shortDescription: "",
      exams: [],
    };

    const saved = JSON.parse(localStorage.getItem("college_data") || "[]");
    const alreadyApplied = saved.some((c: any) => c.id === stableCollegeId);

    if (alreadyApplied) {
      const updated = saved.filter((c: any) => c.id !== stableCollegeId);
      localStorage.setItem("college_data", JSON.stringify(updated));
      if (context) {
        const newIds = context.draft.selectedColleges.filter((id) => id !== stableCollegeId);
        context.selectColleges(newIds);
      }
      setIsApplied(false);
      showToast(`${course.collegeName} removed from application cart`, "success");
    } else {
      const updated = [...saved, collegeData];
      localStorage.setItem("college_data", JSON.stringify(updated));
      if (context) {
        const newIds = [...context.draft.selectedColleges, stableCollegeId];
        context.selectColleges(newIds);
      }
      setIsApplied(true);
      showToast(`${course.title} (${course.collegeName}) added to cart. Apply to more colleges/courses before proceeding!`, "success");
    }
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCollege({
      id: stableCollegeId,
      slug: course.collegeSlug || "",
      name: course.collegeName || "Unknown College",
      description: "",
      shortDescription: "",
      location: "",
      city: "",
      state: "",
      country: "India",
      type: "Private",
      category: course.category,
      founded: 2000,
      students: course.students || 1000,
      internationalStudents: 0,
      courses: 1,
      rating: course.rating || 4.0,
      ranking: 100,
      reviews: course.reviews || 0,
      facilities: [],
      highlights: [],
      admissionRequirements: [],
      applicationDeadline: "",
      tuitionFee: { domestic: "", international: "" },
      image: course.image || "/placeholder.jpg",
      exams: [],
    } as any);
  };

  const displayImage = getCourseImage(course);
  const linkHref = `/top-courses/${course.slug}`;

  return (
    <div className={`bg-background rounded-2xl shadow-sm border border-border overflow-hidden hover:shadow-md transition-all duration-300 ${isList ? 'flex flex-col md:flex-row' : 'flex flex-col h-full'}`}>
      {/* Image Section */}
      <div className={`relative ${isList ? 'md:w-72 flex-shrink-0' : 'w-full shrink-0'}`}>
        <img
          src={displayImage}
          alt={course.title}
          loading="lazy"
          className={`w-full ${isList ? 'h-full' : 'h-48'} object-cover`}
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = "/graphic-era.jpeg";
          }}
        />
        <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-sm text-primary px-3 py-1 rounded-full text-xs font-bold shadow-sm">
          {course.level}
        </div>
        <div className={`absolute top-4 right-4 bg-primary text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider`}>
          {course.source === "api" ? "College" : "Online"}
        </div>
        {/* Compare Button */}
        <button
          onClick={handleCompareClick}
          className={`absolute bottom-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-background/95 shadow-lg transition-all hover:scale-110 ${isCompared
            ? "bg-primary-500 text-white shadow-blue-500/30"
            : "text-muted-foreground hover:bg-background hover:shadow-lg hover:text-primary-500"
            }`}
          aria-label={isCompared ? "Remove from compare" : "Add to compare"}
        >
          {isCompared ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <GitCompare className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                  {course.title.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors text-base" title={course.title}>
                    {course.title}
                  </h3>
                  {course.collegeName && (
                    <div className="flex items-center text-muted-foreground text-xs mt-0.5">
                      <MapPin className="w-3 h-3 mr-1" />
                      <span className="truncate max-w-[200px]">{course.collegeName}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center text-yellow-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${i < Math.round(course.rating) ? "fill-current" : "text-border"}`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-foreground">{course.rating.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({(course.reviews ?? 12).toLocaleString()} reviews)</span>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 py-3 border-y border-border mb-4">
            <div className="text-center">
              <div className="text-xs font-bold text-foreground">{course.duration || "N/A"}</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-tight">Duration</div>
            </div>
            <div className="text-center border-x border-border px-2">
              <div className="text-xs font-bold text-foreground">
                {course.students > 999 ? (course.students / 1000).toFixed(0) + 'K+' : course.students}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-tight">Students</div>
            </div>
            <div className="text-center">
              <div className="text-xs font-bold text-foreground">
                {course.price === 0 ? "Free" : `₹${course.price.toLocaleString("en-IN")}`}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-tight">Fees</div>
            </div>
          </div>

          {/* Highlights/Tags */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            <span className="px-2 py-1 bg-secondary text-muted-foreground rounded text-[10px] font-medium">
              {course.category}
            </span>
            {course.eligibility && (
              <span className="px-2 py-1 bg-primary/5 text-primary rounded text-[10px] font-medium truncate max-w-[180px]" title={course.eligibility}>
                {course.eligibility}
              </span>
            )}
          </div>

          {/* Course Features */}
          {course.features && course.features.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {course.features.slice(0, 2).map((feat: string, idx: number) => (
                <span key={idx} className="px-2 py-1 bg-amber-50 text-amber-700 border border-amber-100 rounded text-[10px] font-medium">
                  {feat}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-auto">
            <button
              onClick={handleApplyClick}
              className={`w-full sm:flex-1 text-sm font-semibold h-9 rounded-lg flex items-center justify-center gap-1.5 transition-all ${isApplied || isInContext
                ? "bg-secondary text-foreground hover:bg-border border border-border"
                : "bg-primary text-white hover:bg-primary/90 shadow-sm hover:shadow"
                }`}
            >
              {isApplied || isInContext ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Applied
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  Apply to Course
                </>
              )}
            </button>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button variant="outline" size="sm" className="flex-1 sm:flex-initial text-xs gap-1 h-9">
                <FileText className="w-3.5 h-3.5" /> Download Brochure
              </Button>
            </div>
          </div>
          <br />
          <div className="flex items-center justify-center">
            <Link href={linkHref} className="w-full">
              <Button size="sm" className="w-full text-xs gap-1 h-9 flex items-center justify-center">
                View Details <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Content Component ──────────────────────────────────────────────────

function TopCoursesContent() {
  const searchParams = useSearchParams();

  // Search parameters mapping from colleges
  const categoryParam = searchParams.get("category") || "All";
  const searchParam = searchParams.get("search") || "";
  const rawStudyMode = searchParams.get("studyMode") || "";
  const studyModeParam = (() => {
    if (!rawStudyMode) return "";
    const lower = rawStudyMode.toLowerCase();
    if (lower.includes("campus")) return "On Campus";
    if (lower.includes("online")) return "Online";
    if (lower.includes("distance")) return "Distance Learning";
    if (lower.includes("international")) return "International";
    return rawStudyMode;
  })();
  const courseParam = searchParams.get("course") || "";
  const streamParam = searchParams.get("stream") || "";
  const specializationParam = searchParams.get("specialization") || "";
  const countryParam = searchParams.get("country");
  const initialCountry = countryParam !== null ? countryParam : "India";
  const feeParam = searchParams.get("fee") || "";
  const examParam = searchParams.get("exam") || "";
  const instituteTypeParam = searchParams.get("instituteType") || "";
  const levelParam = searchParams.get("level") || "";
  const stateParam = searchParams.get("state") || "";
  const cityParam = searchParams.get("city") || "";

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Fetch colleges list using react-query
  const { data: collegesRes, isLoading } = useQuery({
    queryKey: ["public-colleges-list"],
    queryFn: () => collegeService.getColleges({ limit: 1000 }),
  });

  // Map backend colleges
  const mappedColleges = useMemo((): College[] => {
    const list: any[] = collegesRes?.data?.data ?? [];
    return list.map(mapBackendCollege);
  }, [collegesRes]);

  // Unified colleges filters hook
  const {
    filters,
    setFilters,
    filteredColleges,
    activeFiltersCount,
    clearFilters,
  } = useCollegeFilters({
    initialColleges: mappedColleges,
    initialCategory: categoryParam,
    initialSearch: searchParam,
    initialStudyMode: studyModeParam,
    initialCourse: courseParam,
    initialStream: streamParam,
    initialSpecialization: specializationParam,
    initialCountry: initialCountry,
    initialFee: feeParam,
    initialExam: examParam,
    initialInstituteType: instituteTypeParam,
    initialLevel: levelParam,
    initialState: stateParam,
    initialCity: cityParam,
  });

  const handleStateToggle = useCallback(
    (state: string) => setFilters.setSelectedStates(state),
    [setFilters]
  );

  const handleDistrictToggle = useCallback(
    (district: string) => setFilters.setSelectedDistricts(district),
    [setFilters]
  );

  // Map filtered colleges to courses array & apply search/sort parameters
  const filteredCourses = useMemo(() => {
    let result = mapCollegesToCourses(filteredColleges);

    // Apply search filter if specified in the college toolbar
    if (filters.searchQuery) {
      result = result.filter(c =>
        c.title.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        (c.collegeName && c.collegeName.toLowerCase().includes(filters.searchQuery.toLowerCase()))
      );
    }

    // Apply sorting
    switch (filters.sortBy) {
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "fees-low":
        result.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
        break;
      case "fees-high":
        result.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;
      default: // "ranking" -> Sort by students/popularity
        result.sort((a, b) => (b.students ?? 0) - (a.students ?? 0));
    }

    return result;
  }, [filteredColleges, filters.searchQuery, filters.sortBy]);

  return (
    <div className="bg-secondary min-h-screen">
      <PageHeader
        title={
          categoryParam === "All"
            ? "Top Courses"
            : `Top ${categoryParam} Courses`
        }
        subtitle="Explore premier courses, discover curriculum, and jumpstart your career."
        breadcrumbs={[{ label: "Courses" }]}
      />

      <Container className="py-6 lg:py-8">
        {/* Top Banner Ad Placeholder */}
        <AdBannerPlacement page="courses" position="top" className="mb-6" />

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          
          {/* Desktop Sidebar - Reuses CollegeFilterSidebar exactly */}
          <aside className="hidden lg:block w-[280px] flex-shrink-0 space-y-6">
            <div className="sticky top-20 bg-background rounded-xl shadow-sm border border-border h-[calc(100vh-90px)] overflow-y-auto">
              <CollegeFilterSidebar
                selectedStudyModes={filters.selectedStudyModes}
                selectedCourses={filters.selectedCourses}
                selectedStreams={filters.selectedStreams}
                selectedSpecializations={filters.selectedSpecializations}
                selectedCountries={filters.selectedCountries}
                selectedStates={filters.selectedStates}
                selectedDistricts={filters.selectedDistricts}
                selectedFees={filters.selectedFees}
                selectedExams={filters.selectedExams}
                selectedInstituteTypes={filters.selectedInstituteTypes}
                selectedAccreditations={filters.selectedAccreditations}
                activeFiltersCount={activeFiltersCount}
                onStudyModeToggle={setFilters.setSelectedStudyModes}
                onCourseToggle={setFilters.setSelectedCourses}
                onStreamToggle={setFilters.setSelectedStreams}
                onSpecializationToggle={setFilters.setSelectedSpecializations}
                onCountryToggle={setFilters.setSelectedCountries}
                onStateToggle={handleStateToggle}
                onDistrictToggle={handleDistrictToggle}
                onFeesChange={setFilters.setSelectedFees}
                onExamToggle={setFilters.setSelectedExams}
                onInstituteTypeToggle={setFilters.setSelectedInstituteTypes}
                onAccreditationToggle={setFilters.setSelectedAccreditations}
                onClearFilters={clearFilters}
              />
            </div>

            {/* Sidebar Ad Placeholder */}
            <AdBannerPlacement page="courses" position="sidebar" />
          </aside>

          {/* Main Content Area */}
          <section className="flex-1 min-w-0">
            
            {/* Reuses CollegeToolbar Component exactly */}
            <CollegeToolbar
              searchQuery={filters.searchQuery}
              sortBy={filters.sortBy}
              viewMode={filters.viewMode}
              activeFiltersCount={activeFiltersCount}
              onSearchChange={setFilters.setSearchQuery}
              onSortChange={setFilters.setSortBy}
              onViewModeChange={setFilters.setViewMode}
              onMobileFilterOpen={() => setIsMobileFilterOpen(true)}
            />

            {/* Reuses ActiveFilterTags Component exactly */}
            <ActiveFilterTags
              selectedStudyModes={filters.selectedStudyModes}
              selectedCourses={filters.selectedCourses}
              selectedStreams={filters.selectedStreams}
              selectedSpecializations={filters.selectedSpecializations}
              selectedCountries={filters.selectedCountries}
              selectedStates={filters.selectedStates}
              selectedDistricts={filters.selectedDistricts}
              selectedFees={filters.selectedFees}
              selectedExams={filters.selectedExams}
              selectedInstituteTypes={filters.selectedInstituteTypes}
              selectedAccreditations={filters.selectedAccreditations}
              onStudyModeRemove={setFilters.setSelectedStudyModes}
              onCourseRemove={setFilters.setSelectedCourses}
              onStreamRemove={setFilters.setSelectedStreams}
              onSpecializationRemove={setFilters.setSelectedSpecializations}
              onCountryRemove={setFilters.setSelectedCountries}
              onStateRemove={handleStateToggle}
              onDistrictRemove={handleDistrictToggle}
              onFeesRemove={(fee) => setFilters.setSelectedFees([fee])}
              onExamRemove={setFilters.setSelectedExams}
              onInstituteTypeRemove={setFilters.setSelectedInstituteTypes}
              onAccreditationRemove={setFilters.setSelectedAccreditations}
            />

            {/* Results count banner */}
            <div className="mb-6 flex items-center justify-between border-b border-slate-150 pb-4">
              <p className="text-sm text-muted-foreground font-medium">
                Showing <span className="font-bold text-foreground">{isLoading ? "..." : filteredCourses.length}</span> premium courses
              </p>
            </div>

            {/* Grid/List of Courses - Rendered using CourseCardExtended */}
            {isLoading ? (
              <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : filteredCourses.length > 0 ? (
              <>
                <div className={filters.viewMode === "grid" ? "grid gap-6 grid-cols-1 md:grid-cols-2" : "flex flex-col gap-6"}>
                  {filteredCourses.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((course, index) => (
                    <React.Fragment key={course.id}>
                      <CourseCardExtended
                        course={course}
                        viewMode={filters.viewMode}
                      />
                      {index === 3 && (
                        <div className={filters.viewMode === "grid" ? "col-span-full" : "w-full"}>
                          <AdBannerPlacement page="courses" position="central" />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                {filteredCourses.length > itemsPerPage && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</Button>
                    <span className="text-sm font-medium text-muted-foreground">Page {currentPage} of {Math.ceil(filteredCourses.length / itemsPerPage)}</span>
                    <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredCourses.length / itemsPerPage), p + 1))} disabled={currentPage === Math.ceil(filteredCourses.length / itemsPerPage)}>Next</Button>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-background rounded-3xl p-16 text-center shadow-sm border border-border">
                <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-secondary mb-6">
                  <BookOpen className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">No premium courses found</h3>
                <p className="text-muted-foreground mb-8 max-w-sm mx-auto text-sm">
                  We couldn't find any courses that match your current filters. Try resetting the filters.
                </p>
                <Button onClick={clearFilters} className="rounded-full px-8">Clear All Filters</Button>
              </div>
            )}
          </section>
        </div>
      </Container>

      {/* Mobile Filter Drawer - Reuses MobileFilterDrawer exactly */}
      <MobileFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        selectedStudyModes={filters.selectedStudyModes}
        selectedCourses={filters.selectedCourses}
        selectedStreams={filters.selectedStreams}
        selectedSpecializations={filters.selectedSpecializations}
        selectedCountries={filters.selectedCountries}
        selectedStates={filters.selectedStates}
        selectedDistricts={filters.selectedDistricts}
        selectedFees={filters.selectedFees}
        selectedExams={filters.selectedExams}
        selectedInstituteTypes={filters.selectedInstituteTypes}
        selectedAccreditations={filters.selectedAccreditations}
        activeFiltersCount={activeFiltersCount}
        onStudyModeToggle={setFilters.setSelectedStudyModes}
        onCourseToggle={setFilters.setSelectedCourses}
        onStreamToggle={setFilters.setSelectedStreams}
        onSpecializationToggle={setFilters.setSelectedSpecializations}
        onCountryToggle={setFilters.setSelectedCountries}
        onStateToggle={handleStateToggle}
        onDistrictToggle={handleDistrictToggle}
        onFeesChange={setFilters.setSelectedFees}
        onExamToggle={setFilters.setSelectedExams}
        onInstituteTypeToggle={setFilters.setSelectedInstituteTypes}
        onAccreditationToggle={setFilters.setSelectedAccreditations}
        onClearFilters={clearFilters}
        filteredCount={filteredColleges.length}
      />
    </div>
  );
}

export default function TopCoursesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[70vh] bg-secondary">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-border border-t-primary" />
            <p className="text-sm font-medium text-muted-foreground animate-pulse">
              Finding best courses...
            </p>
          </div>
        </div>
      }
    >
      <TopCoursesContent />
    </Suspense>
  );
}






