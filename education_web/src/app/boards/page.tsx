"use client";

import { useState, useMemo } from "react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/shared/Card";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { boards } from "@/features/boards/data";
import { Search, Filter, X, Users, BookOpen, Award, Building2 } from "lucide-react";

const TYPES = [
  { value: "All", label: "All Types" },
  { value: "School", label: "School Board" },
  { value: "College", label: "College" },
  { value: "University", label: "University" },
  { value: "Institute", label: "Institute" },
];

export default function BoardsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [showFilters, setShowFilters] = useState(false);

  const filteredBoards = useMemo(() => {
    let result = [...boards];

    if (searchQuery) {
      result = result.filter(b =>
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (selectedType !== "All") {
      result = result.filter(b => b.type === selectedType);
    }

    switch (sortBy) {
      case "popular":
        result.sort((a, b) => b.reviews - a.reviews);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return result;
  }, [searchQuery, selectedType, sortBy]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedType("All");
  };

  const hasActiveFilters = searchQuery || selectedType !== "All";

  return (
    <>
      <PageHeader
        title="Education Boards"
        subtitle="Explore schools, colleges, and universities across India"
        breadcrumbs={[{ label: "Boards" }]}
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
                  placeholder="Search boards by name, location..."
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
                     { value: "rating", label: "Highest Rated" },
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
                 {/* Type Filter */}
                 <div className="w-full md:w-auto">
                   <Select
                     value={selectedType}
                     onChange={(e) => setSelectedType(e.target.value)}
                     options={TYPES}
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
              Showing <span className="font-semibold text-foreground">{filteredBoards.length}</span> boards
            </p>
          </div>

          {/* Boards Grid */}
          {filteredBoards.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredBoards.map((board) => (
                <Card
                  key={board.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-all hover:shadow-lg hover:-translate-y-1"
                >
                  <div className="relative h-32 overflow-hidden">
                    <img
                      src={board.image}
                      alt={board.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <Badge variant="default" className="bg-background/20 text-white border-white/30 backdrop-blur-sm">
                        {board.type}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="mb-2 text-lg font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                      {board.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3 flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      {board.state}
                    </p>

                    <div className="mt-auto flex items-center justify-between text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Award className="h-4 w-4 text-yellow-500" />
                        {board.rating}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {board.reviews} reviews
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
                <Building2 className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No boards found</h3>
              <p className="text-muted-foreground mb-4">Try adjusting your filters or search query</p>
              <Button onClick={clearFilters}>Clear Filters</Button>
            </div>
          )}
        </Container>
      </main>
    </>
  );
}
