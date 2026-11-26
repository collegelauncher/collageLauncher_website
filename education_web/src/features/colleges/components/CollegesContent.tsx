"use client";

import { useState, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import CollegeFilterSidebar from "@/features/colleges/components/CollegeFilterSidebar";
import CollegeToolbar from "@/features/colleges/components/CollegeToolbar";
import ActiveFilterTags from "@/features/colleges/components/ActiveFilterTags";
import CollegeList from "@/features/colleges/components/CollegeList";
import MobileFilterDrawer from "@/features/colleges/components/MobileFilterDrawer";
import { useCollegeFilters } from "@/features/colleges/hooks/useCollegeFilters";
import { College } from "@/types";
import { collegeService } from "@/services/college.service";
import { getCollegeBannerImage } from "@/utils/collegeImage";

import AdBannerPlacement from "@/components/common/AdBannerPlacement";

// ─── helpers ─────────────────────────────────────────────────────────────────

function formatFee(fees?: number): string {
  if (fees && fees > 0) {
    return `₹${fees.toLocaleString("en-IN")}/year`;
  }
  return "₹1,00,000/year";
}

function deriveCollegeCategory(coll: any): string {
  if (coll.category && coll.category !== "General" && coll.category !== "Other") {
    return coll.category;
  }

  const courseList = Array.isArray(coll.courses) ? coll.courses : [];
  if (courseList.length === 0) return coll.category || "General";

  for (const course of courseList) {
    const name = (course.name || "").toLowerCase();
    if (name.includes("engineer") || name.includes("technology") || name.includes("b.tech") || name.includes("btech") || name.includes("m.tech") || name.includes("mtech") || name.includes("b.e") || name.includes("b.e.")) {
      return "Engineering";
    }
    if (name.includes("mba") || name.includes("management") || name.includes("business") || name.includes("bba") || name.includes("pgdm")) {
      return "Management";
    }
    if (name.includes("mbbs") || name.includes("medical") || name.includes("medicine") || name.includes("bds") || name.includes("dental") || name.includes("nursing")) {
      return "Medical";
    }
    if (name.includes("pharmacy") || name.includes("b.pharma") || name.includes("bpharm") || name.includes("d.pharm")) {
      return "Pharmacy";
    }
    if (name.includes("bca") || name.includes("mca") || name.includes("computer") || name.includes("information technology")) {
      return "Computer";
    }
    if (name.includes("science") || name.includes("b.sc") || name.includes("bsc") || name.includes("m.sc") || name.includes("msc")) {
      return "Science";
    }
    if (name.includes("commerce") || name.includes("b.com") || name.includes("bcom") || name.includes("m.com") || name.includes("mcom") || name.includes("ca ") || name.includes("cs ")) {
      return "Commerce";
    }
    if (name.includes("law") || name.includes("llb") || name.includes("llm")) {
      return "Law";
    }
    if (name.includes("b.ed") || name.includes("bed") || name.includes("education") || name.includes("teaching")) {
      return "Education";
    }
    if (name.includes("arch") || name.includes("architecture")) {
      return "Architecture";
    }
    if (name.includes("arts") || name.includes("b.a") || name.includes("m.a")) {
      return "Arts";
    }
  }

  return coll.category || "General";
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
    slug: coll.slug || coll._id || "",
    name: coll.name ?? "Unknown College",
    description: coll.description || "",
    shortDescription: coll.shortDescription || coll.description?.slice(0, 100) || "",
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

// ─── main content ─────────────────────────────────────────────────────────────

export function CollegesContent({ cityOverride }: { cityOverride?: string }) {
  const searchParams = useSearchParams();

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
  const cityParam = cityOverride || searchParams.get("city") || "";

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const { data: collegesRes, isLoading, isError } = useQuery({
    queryKey: ["public-colleges-list"],
    queryFn: () => collegeService.getColleges({ limit: 1000 }),
  });

  const mappedColleges = useMemo((): College[] => {
    const list: any[] = collegesRes?.data?.data ?? [];
    return list.map(mapBackendCollege);
  }, [collegesRes]);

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

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const paginatedColleges = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredColleges.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredColleges, currentPage]);

  const totalPages = Math.ceil(filteredColleges.length / itemsPerPage);

  return (
    <div className="bg-secondary min-h-screen">
      <PageHeader
        title={
          filters.selectedStreams.length === 1
            ? `Top ${filters.selectedStreams[0]} Colleges`
            : "Top Colleges"
        }
        subtitle="Explore premier institutions, compare rankings, and find your perfect academic home."
        breadcrumbs={[{ label: "Colleges" }]}
      />

      <Container className="py-6 lg:py-8">
        {/* Top Banner Ad Placeholder */}
        <AdBannerPlacement page="colleges" position="top" className="mb-6" />

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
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
                onClearFilters={() => {
                  clearFilters();
                  setCurrentPage(1);
                }}
              />
            </div>

            {/* Sidebar Ad Placeholder */}
            <AdBannerPlacement page="colleges" position="sidebar" />
          </aside>

          <section className="flex-1 min-w-0">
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
              onStateRemove={setFilters.setSelectedStates}
              onDistrictRemove={setFilters.setSelectedDistricts}
              onFeesRemove={(fee) =>
                setFilters.setSelectedFees(
                  filters.selectedFees.filter((f) => f !== fee)
                )
              }
              onExamRemove={setFilters.setSelectedExams}
              onInstituteTypeRemove={setFilters.setSelectedInstituteTypes}
              onAccreditationRemove={setFilters.setSelectedAccreditations}
            />

            {isLoading ? (
              <div className="flex items-center justify-center min-h-[40vh]">
                <div className="flex flex-col items-center gap-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-border border-t-primary" />
                  <p className="text-sm font-medium text-muted-foreground animate-pulse">
                    Loading colleges...
                  </p>
                </div>
              </div>
            ) : isError ? (
              <div className="flex items-center justify-center min-h-[40vh]">
                <p className="text-sm text-muted-foreground">
                  Failed to load colleges. Please try again.
                </p>
              </div>
            ) : (
              <>
                <div className="mb-6 px-1">
                  <p className="text-sm text-muted-foreground font-medium">
                    Showing{" "}
                    <span className="text-foreground font-bold">
                      {paginatedColleges.length}
                    </span>{" "}
                    of{" "}
                    <span className="text-foreground font-bold">
                      {filteredColleges.length}
                    </span>{" "}
                    colleges
                  </p>
                </div>

                <CollegeList
                  colleges={paginatedColleges}
                  viewMode={filters.viewMode}
                  onClearFilters={clearFilters}
                />

                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-4">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 rounded-md bg-secondary text-foreground disabled:opacity-50 font-medium"
                    >
                      Previous
                    </button>
                    <span className="text-sm font-medium text-muted-foreground">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 rounded-md bg-primary text-white disabled:opacity-50 font-medium"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </Container>

      <div className="fixed bottom-6 right-6 z-50 lg:hidden">
        <button
          onClick={() => setIsMobileFilterOpen(true)}
          className="rounded-full h-14 w-14 shadow-2xl flex items-center justify-center bg-primary text-white p-0"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            />
          </svg>
          {activeFiltersCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-accent text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-white">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      <MobileFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        filteredCount={filteredColleges.length}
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
        onClearFilters={() => {
          clearFilters();
          setCurrentPage(1);
        }}
      />
    </div>
  );
}
