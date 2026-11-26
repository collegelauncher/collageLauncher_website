import { X, Filter } from "lucide-react";
import { Button } from "@/components/ui/Button";
import CollegeFilterSidebar from "./CollegeFilterSidebar";

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filteredCount: number;
  // All props for Sidebar
  selectedStudyModes: string[];
  selectedCourses: string[];
  selectedStreams: string[];
  selectedSpecializations: string[];
  selectedCountries: string[];
  selectedStates: string[];
  selectedDistricts: string[];
  selectedFees: string[];
  selectedExams: string[];
  selectedInstituteTypes: string[];
  selectedAccreditations: string[];
  activeFiltersCount: number;
  onStudyModeToggle: (mode: string) => void;
  onCourseToggle: (course: string) => void;
  onStreamToggle: (stream: string) => void;
  onSpecializationToggle: (spec: string) => void;
  onCountryToggle: (country: string) => void;
  onStateToggle: (state: string) => void;
  onDistrictToggle: (district: string) => void;
  onFeesChange: (fees: string[]) => void;
  onExamToggle: (exam: string) => void;
  onInstituteTypeToggle: (type: string) => void;
  onAccreditationToggle: (acc: string) => void;
  onClearFilters: () => void;
}

export default function MobileFilterDrawer({
  isOpen,
  onClose,
  filteredCount,
  ...sidebarProps
}: MobileFilterDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] lg:hidden">
      <div
        className={`absolute inset-0 bg-primary/40 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <div className={`absolute right-0 top-0 bottom-0 w-full max-w-[320px] bg-background shadow-2xl flex flex-col transition-transform duration-300 ease-out transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Filters</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <CollegeFilterSidebar {...sidebarProps} />
        </div>
        <div className="p-5 border-t border-border bg-secondary">
          <Button className="w-full rounded-xl h-12 font-bold shadow-soft" onClick={onClose}>
            Show {filteredCount} Results
          </Button>
        </div>
      </div>
    </div>
  );
}
