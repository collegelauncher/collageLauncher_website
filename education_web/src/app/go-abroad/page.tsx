"use client";

import { useState, useMemo } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { CollegeCard } from "@/features/colleges/components/CollegeCard";
import { useColleges } from "@/features/colleges/hooks/useColleges";
import { Search, Globe, Compass, GraduationCap, ArrowRight } from "lucide-react";
import Link from "next/link";

const SORT_OPTIONS = [
  { value: "rating",  label: "Sort by Rating" },
  { value: "popular", label: "Sort by Popularity" },
  { value: "courses", label: "Sort by Courses" },
];

const DESTINATIONS = [
  { code: "all", name: "All Countries", icon: Globe, desc: "Global options" },
  { code: "USA", name: "United States", icon: Compass, desc: "Ivy leagues & research hubs" },
  { code: "UK", name: "United Kingdom", icon: Compass, desc: "Collegiate & fast-track degrees" },
  { code: "Canada", name: "Canada", icon: Compass, desc: "Co-op & post-study work routes" },
  { code: "Australia", name: "Australia", icon: Compass, desc: "Leading campuses & sunshine" },
];

export default function GoAbroadPage() {
  const { colleges, isLoading } = useColleges();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [selectedCountry, setSelectedCountry] = useState("all");

  const displayColleges = useMemo(() => {
    return colleges.filter(
      (c) => c.country && c.country.toLowerCase() !== "india" && c.country.toLowerCase() !== "in"
    );
  }, [colleges]);

  const filteredAndSorted = useMemo(() => {
    // 1. Filter by country chip
    let result = displayColleges;
    if (selectedCountry !== "all") {
      result = result.filter(
        (c) => c.country.toLowerCase() === selectedCountry.toLowerCase()
      );
    }

    // 2. Filter by search input
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.country.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );
    }

    // 3. Sort
    return [...result].sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "popular") return b.students - a.students;
      if (sortBy === "courses") return b.courses - a.courses;
      return 0;
    });
  }, [displayColleges, selectedCountry, search, sortBy]);

  return (
    <>
      <PageHeader
        title="Study Abroad Destinations"
        subtitle="Explore globally ranked universities and choose your dream learning destination"
        breadcrumbs={[{ label: "Colleges", href: "/colleges" }, { label: "Study Abroad" }]}
      />

      <Container className="py-12">
        {/* DESTINATION SELECTION GRID */}
        <section className="mb-12">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-primary px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
              Popular Study Destinations
            </span>
            <h2 className="text-2xl font-bold mt-3 text-foreground">Where would you like to study?</h2>
            <p className="text-muted-foreground text-sm mt-2">
              Select a destination to filter top-tier universities and access customized application pathways.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {DESTINATIONS.map((dest) => {
              const Icon = dest.icon;
              const isSelected = selectedCountry.toLowerCase() === dest.code.toLowerCase();
              return (
                <button
                  key={dest.code}
                  onClick={() => setSelectedCountry(dest.code)}
                  className={`flex flex-col items-center justify-center p-5 rounded-2xl border text-center transition-all duration-300 ${
                    isSelected
                      ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 -translate-y-1"
                      : "bg-background text-foreground border-border hover:border-primary/40 hover:shadow-soft"
                  }`}
                >
                  <div className={`p-3 rounded-xl mb-3 ${isSelected ? "bg-white/10 text-white" : "bg-primary/5 text-primary"}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-semibold text-sm leading-tight">{dest.name}</span>
                  <span className={`text-[10px] mt-1 ${isSelected ? "text-white/70" : "text-muted-foreground"}`}>{dest.desc}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* FILTERS */}
        <section className="mb-8 bg-background border border-border rounded-2xl p-4 shadow-soft">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:flex-1">
              <Input
                type="text"
                placeholder="Search international universities by name, city, or courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon={<Search className="h-4 w-4 text-muted-foreground" />}
                className="w-full pl-10 h-11"
              />
            </div>
            <div className="w-full sm:w-56 shrink-0">
              <Select
                options={SORT_OPTIONS}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full h-11"
              />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground px-1">
            <p>
              {isLoading ? "Fetching list..." : `Showing ${filteredAndSorted.length} matching college${filteredAndSorted.length !== 1 ? "s" : ""}`}
            </p>
            {selectedCountry !== "all" && (
              <button
                onClick={() => setSelectedCountry("all")}
                className="text-primary hover:underline font-medium"
              >
                Clear country filter
              </button>
            )}
          </div>
        </section>

        {/* UNIVERSITIES GRID */}
        {isLoading ? (
          <div className="flex justify-center py-24">
            <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-border border-t-primary" />
          </div>
        ) : filteredAndSorted.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAndSorted.map((college) => (
              <CollegeCard key={college.id} college={college as any} variant="default" />
            ))}
          </div>
        ) : displayColleges.length === 0 ? (
          <div className="text-center py-20 bg-background border border-border rounded-2xl p-8 shadow-inner">
            <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-60" />
            <h3 className="font-bold text-lg text-foreground mb-1">No international colleges found yet</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Our study abroad catalog is currently being updated. You can browse through our extensive list of domestic universities and colleges.
            </p>
            <Link href="/colleges">
              <Button className="mt-4 rounded-full" size="sm">
                Browse Domestic Colleges
              </Button>
            </Link>
          </div>
        ) : (
          <div className="text-center py-20 bg-background border border-border rounded-2xl p-8 shadow-inner">
            <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-60" />
            <h3 className="font-bold text-lg text-foreground mb-1">No colleges match your search</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              We couldn't find any colleges in {selectedCountry === "all" ? "our directory" : selectedCountry} matching your current criteria. Try resetting your search.
            </p>
            <Button onClick={() => { setSearch(""); setSelectedCountry("all"); }} className="mt-4 rounded-full" size="sm">
              Reset Filters
            </Button>
          </div>
        )}

        {/* VISA CTA */}
        <div className="mt-16 rounded-3xl bg-gradient-to-br from-[#1e293b] via-[#0f172a] to-black p-10 md:p-14 text-center text-white relative overflow-hidden shadow-2xl border border-slate-800">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.08)_0%,transparent_70%)] z-0" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#33415510_1px,transparent_1px),linear-gradient(to_bottom,#33415510_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] opacity-30 z-0" />
          
          <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Visa Audit & Guidance
            </span>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Need Professional Student Visa Assistance?</h2>
            <p className="text-slate-400 text-sm md:text-base leading-relaxed">
              Applying abroad is only half the journey. Our dedicated visa officers will audit your documentation, evaluate bank statements, and prepare you for embassy mock interviews to secure a 98% success rate.
            </p>
            <div className="pt-2">
              <Link href="/contact?course=visa%20guidance&message=Hi%2C%20I%20am%20interested%20in%20studying%20abroad%20and%20need%20expert%20assistance%20for%20my%20student%20visa.">
                <Button variant="white" size="lg" className="rounded-full shadow-lg font-bold px-8 py-3 text-slate-900 bg-white hover:bg-slate-100 hover:scale-[1.03] transition-all duration-200">
                  Contact Visa Experts
                  <ArrowRight className="ml-2 h-4 w-4 inline-block" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
