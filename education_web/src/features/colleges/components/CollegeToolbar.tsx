import { Search, LayoutGrid, List, Filter } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

interface CollegeToolbarProps {
  searchQuery: string;
  sortBy: string;
  viewMode: "grid" | "list";
  activeFiltersCount: number;
  onSearchChange: (query: string) => void;
  onSortChange: (sort: any) => void;
  onViewModeChange: (mode: "grid" | "list") => void;
  onMobileFilterOpen: () => void;
}

export default function CollegeToolbar({
  searchQuery,
  sortBy,
  viewMode,
  activeFiltersCount,
  onSearchChange,
  onSortChange,
  onViewModeChange,
  onMobileFilterOpen,
}: CollegeToolbarProps) {
  return (
    <div className="bg-background p-4 rounded-2xl shadow-sm border border-border mb-6 space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search colleges, cities or states..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-11 pl-11 pr-4 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Sort */}
          <div className="w-full md:w-44">
            <Select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              options={[
                { value: "ranking", label: "NIRF Ranking" },
                { value: "rating", label: "Highest Rated" },
                { value: "fees-low", label: "Fees: Low to High" },
                { value: "fees-high", label: "Fees: High to Low" },
              ]}
              className="h-11 text-xs font-medium"
            />
          </div>

          {/* View Toggle */}
          <div className="flex bg-secondary p-1 rounded-xl">
            <button
              onClick={() => onViewModeChange("grid")}
              className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:text-muted-foreground"}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange("list")}
              className={`p-2 rounded-lg transition-all ${viewMode === "list" ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:text-muted-foreground"}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Filter Toggle */}
          <Button
            variant="outline"
            className="lg:hidden h-11 px-4 gap-2 border-border"
            onClick={onMobileFilterOpen}
          >
            <Filter className="h-4 w-4" />
            <span className="text-xs font-bold">Filters</span>
            {activeFiltersCount > 0 && (
              <span className="ml-1 bg-primary text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">
                {activeFiltersCount}
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
