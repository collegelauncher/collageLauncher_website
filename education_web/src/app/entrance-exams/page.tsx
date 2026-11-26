 "use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/shared/Card";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useQuery } from "@tanstack/react-query";
import { examService } from "@/services/exam.service";
import { Exam } from "@/features/exams/types";
import { FileText, Calendar, Search, Filter, X, Building2, Clock } from "lucide-react";

const CATEGORIES = [
  { value: "All", label: "All Categories" },
  { value: "engineering", label: "Engineering" },
  { value: "medical", label: "Medical" },
  { value: "management", label: "Management" },
  { value: "law", label: "Law" },
  { value: "general", label: "General" },
];

const LEVELS = [
  { value: "All", label: "All Levels" },
  { value: "National", label: "National" },
  { value: "State", label: "State" },
  { value: "University", label: "University" },
  { value: "Institute", label: "Institute" },
];

function EntranceExamsContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") || "";

  const initialCategory = useMemo(() => {
    const val = categoryParam.toLowerCase();
    return CATEGORIES.some(c => c.value === val) ? val : "All";
  }, [categoryParam]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (initialCategory !== "All") {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const { data: examsRes, isLoading } = useQuery({
    queryKey: ["public-exams-list"],
    queryFn: () => examService.getExams({ limit: 1000 }),
  });

  const mappedExams = useMemo((): Exam[] => {
    const list = examsRes?.data?.data ?? [];
    return list.map((e: any) => ({
      ...e,
      id: e._id || e.id,
    }));
  }, [examsRes]);

  const filteredExams = useMemo(() => {
    let result = [...mappedExams];

    if (searchQuery) {
      result = result.filter(e =>
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.fullName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (selectedCategory !== "All") {
      result = result.filter(e => e.category === selectedCategory);
    }
    if (selectedLevel !== "All") {
      result = result.filter(e => e.examLevel === selectedLevel);
    }

    switch (sortBy) {
      case "popular":
        result.sort((a, b) => b.reviews - a.reviews);
        break;
      case "newest":
        result.sort((a, b) => (b.id > a.id ? 1 : -1));
        break;
      default:
        break;
    }

    return result;
  }, [mappedExams, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedLevel("All");
  };

  const hasActiveFilters = searchQuery || selectedCategory !== "All" || selectedLevel !== "All";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-secondary">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Entrance Exams"
        subtitle="Stay updated with latest exam notifications, dates, and preparation tips"
        breadcrumbs={[{ label: "Exams" }]}
      />

      <main className="min-h-screen bg-secondary">
        <Container className="py-12">
          {/* Search & Filter Bar */}
          <div className="mb-8 flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search exams by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-12 pl-12 pr-4 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-transparent transition-all"
                />
              </div>

               {/* Sort */}
               <div className="w-full md:w-48">
                 <Select
                   value={sortBy}
                   onChange={(e) => setSortBy(e.target.value)}
                   options={[
                     { value: "popular", label: "Most Popular" },
                     { value: "newest", label: "Newest" },
                   ]}
                 />
               </div>

              {/* Mobile Filter Toggle */}
              <Button
                variant="outline"
                className="lg:hidden gap-2"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4" />
                {showFilters ? "Hide Filters" : "Show Filters"}
              </Button>
            </div>

            {/* Desktop Filters */}
            <div className={`${showFilters ? "block" : "hidden lg:block"} lg:flex lg:items-center lg:gap-6`}>
              <div className="flex flex-wrap gap-3">
                 {/* Category */}
                 <div className="w-full md:w-auto">
                   <Select
                     value={selectedCategory}
                     onChange={(e) => setSelectedCategory(e.target.value)}
                     options={CATEGORIES}
                   />
                 </div>

                 {/* Level */}
                 <div className="w-full md:w-auto">
                   <Select
                     value={selectedLevel}
                     onChange={(e) => setSelectedLevel(e.target.value)}
                     options={LEVELS}
                   />
                 </div>

                {/* Clear */}
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1.5 h-10">
                    <X className="h-4 w-4" /> Clear all
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-6">
            <p className="text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{filteredExams.length}</span> exams
            </p>
          </div>

          {/* Exams Grid */}
          {filteredExams.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredExams.map((exam) => (
                <Card
                  key={exam.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm transition-all hover:shadow-lg hover:-translate-y-1"
                >
                  {/* Header with gradient */}
                  <div className="relative h-24 bg-gradient-to-r from-primary to-primary-light p-5">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
                    <div className="relative flex items-start justify-between">
                      <div className="bg-background/10 backdrop-blur-sm p-2 rounded-xl">
                        <FileText className="h-6 w-6 text-white" />
                      </div>
                      <Badge variant="default" className="bg-background/20 text-white border-white/30">
                        {exam.category}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="mb-2 text-lg font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                      {exam.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      {exam.conductingBody}
                    </p>

                    <div className="mt-auto space-y-3 pt-4 border-t border-border">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          {exam.frequency}
                        </span>
                        <span className="font-semibold text-primary">{exam.applicationFee}</span>
                      </div>

                      <Link href={`/entrance-exams/${exam.slug}`}>
                        <Button variant="outline" size="sm" className="w-full rounded-full">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No exams found</h3>
              <p className="text-muted-foreground mb-4">Try adjusting your filters or search query</p>
              <Button onClick={clearFilters}>Clear Filters</Button>
            </div>
          )}

          {/* Load More */}
          {filteredExams.length > 0 && filteredExams.length > 12 && (
            <div className="mt-12 text-center">
              <Button variant="outline" size="lg">
                Load More Exams
              </Button>
            </div>
          )}
        </Container>
      </main>
    </>
  );
}

export default function EntranceExamsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen bg-secondary">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      }
    >
      <EntranceExamsContent />
    </Suspense>
  );
}
