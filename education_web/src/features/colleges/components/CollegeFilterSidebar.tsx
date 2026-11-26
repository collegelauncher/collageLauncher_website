"use client";

import { useState, useMemo } from "react";
import { ChevronDown, Trash2, Search, X, Plus, Minus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { collegeService } from "@/services/college.service";

interface CollegeFilterSidebarProps {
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
  onSpecializationToggle: (specialization: string) => void;
  onCountryToggle: (country: string) => void;
  onStateToggle: (state: string) => void;
  onDistrictToggle: (district: string) => void;
  onFeesChange: (fees: string[]) => void;
  onExamToggle: (exam: string) => void;
  onInstituteTypeToggle: (type: string) => void;
  onAccreditationToggle: (accreditation: string) => void;
  onClearFilters: () => void;
}

// Exported for backwards-compatibility with AdmissionPopup
export const STATE_DISTRICTS: Record<string, string[]> = {
  "Uttarakhand": ["Dehradun", "Haridwar", "Nainital", "Rishikesh", "Haldwani"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad", "Thane"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem"],
  "Karnataka": ["Bangalore", "Mysore", "Hubli", "Mangalore", "Belgaum"],
  "Uttar Pradesh": ["Kanpur", "Lucknow", "Agra", "Varanasi", "Allahabad", "Noida"],
  "Delhi": ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"],
  "Rajasthan": ["Jaipur", "Udaipur", "Jodhpur", "Kota", "Bikaner"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],
  "Punjab": ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar", "Patiala"],
  "Kerala": ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur"],
  "Haryana": ["Gurgaon", "Faridabad", "Panipat", "Ambala", "Hisar"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Puri"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur"]
};

export default function CollegeFilterSidebar({


  selectedStudyModes,
  selectedCourses,
  selectedStreams,
  selectedSpecializations,
  selectedCountries,
  selectedStates,
  selectedDistricts,
  selectedFees,
  selectedExams,
  selectedInstituteTypes,
  selectedAccreditations,
  activeFiltersCount,
  onStudyModeToggle,
  onCourseToggle,
  onStreamToggle,
  onSpecializationToggle,
  onCountryToggle,
  onStateToggle,
  onDistrictToggle,
  onFeesChange,
  onExamToggle,
  onInstituteTypeToggle,
  onAccreditationToggle,
  onClearFilters,
}: CollegeFilterSidebarProps) {

  // Fetch dynamic filters from backend API
  const { data: publicFiltersResponse } = useQuery({
    queryKey: ["public-filters"],
    queryFn: collegeService.getFilters,
  });

  const apiFilters = useMemo(() => publicFiltersResponse?.data || {}, [publicFiltersResponse]);

  // ─── 100% Dynamic Filters directly from Backend API Response ────────────────
  const studyModes: string[] = useMemo(() => apiFilters.studyModes || [], [apiFilters.studyModes]);
  const courses: string[] = useMemo(() => apiFilters.courses || [], [apiFilters.courses]);
  const streams: string[] = useMemo(() => apiFilters.streams || [], [apiFilters.streams]);
  const specializations: string[] = useMemo(() => apiFilters.specializations || [], [apiFilters.specializations]);
  const countries: string[] = useMemo(() => apiFilters.countries || [], [apiFilters.countries]);

  // All 36 States & UTs dynamically extracted from API response's stateDistricts keys
  const states: string[] = useMemo(() => {
    if (apiFilters.stateDistricts && Object.keys(apiFilters.stateDistricts).length > 0) {
      return Object.keys(apiFilters.stateDistricts).sort((a, b) => a.localeCompare(b));
    }
    return apiFilters.states || [];
  }, [apiFilters.stateDistricts, apiFilters.states]);

  // All districts dynamically taken directly from API response
  const stateDistricts: Record<string, string[]> = useMemo(() => {
    return (apiFilters.stateDistricts && typeof apiFilters.stateDistricts === "object")
      ? (apiFilters.stateDistricts as Record<string, string[]>)
      : {};
  }, [apiFilters.stateDistricts]);

  const feePresets: { label: string; value: string }[] = useMemo(() => apiFilters.feePresets || [], [apiFilters.feePresets]);
  const exams: string[] = useMemo(() => apiFilters.exams || [], [apiFilters.exams]);
  const instituteTypes: string[] = useMemo(() => apiFilters.instituteTypes || [], [apiFilters.instituteTypes]);
  const accreditations: string[] = useMemo(() => apiFilters.accreditations || [], [apiFilters.accreditations]);

  // ─── Accordion state ───────────────────────────────────────────────────────
  const [openSections, setOpenSections] = useState<Set<string>>(
    new Set(["studyMode", "stream", "country", "state", "courses"])
  );

  const toggleSection = (section: string) => {
    setOpenSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
        if (section === "stream") setStreamSearch("");
        if (section === "specialization") setSpecSearch("");
        if (section === "courses") setCourseSearch("");
        if (section === "state") setStateSearch("");
      } else {
        next.add(section);
      }
      return next;
    });
  };

  // ─── Search states ─────────────────────────────────────────────────────────
  const [streamSearch, setStreamSearch] = useState("");
  const [specSearch, setSpecSearch] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [stateSearch, setStateSearch] = useState("");

  const filteredStreams = useMemo(() =>
    streams.filter((s: string) => s.toLowerCase().includes(streamSearch.toLowerCase())),
    [streamSearch, streams]
  );

  const filteredCourses = useMemo(() =>
    courses.filter((c: string) => c.toLowerCase().includes(courseSearch.toLowerCase())),
    [courseSearch, courses]
  );

  const filteredStates = useMemo(() =>
    states.filter((s: string) => s.toLowerCase().includes(stateSearch.toLowerCase())),
    [stateSearch, states]
  );

  const filteredSpecializations = useMemo(() =>
    specializations.filter((s: string) => s.toLowerCase().includes(specSearch.toLowerCase())),
    [specSearch, specializations]
  );

  // ─── Dependent district logic ──────────────────────────────────────────────
  const availableDistricts = useMemo(() => selectedStates
    .flatMap(state => stateDistricts[state] || [])
    .filter((d, i, arr) => arr.indexOf(d) === i),
    [selectedStates, stateDistricts]
  );

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-10 bg-background border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            <h2 className="text-sm font-bold text-foreground">Filters</h2>
          </div>
          {activeFiltersCount > 0 && (
            <button
              onClick={onClearFilters}
              className="text-[10px] font-semibold text-red-500 hover:text-red-600 transition-colors flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-red-50"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
        {activeFiltersCount > 0 && (
          <div className="mt-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 bg-primary/10 text-primary rounded text-[9px] font-bold">
            <span className="w-1 h-1 rounded-full bg-primary animate-pulse" />
            {activeFiltersCount} active
          </div>
        )}
      </div>

      {/* ── Filter Sections ───────────────────────────────────────────────────── */}
      <div className="flex-1 px-4 py-3 space-y-3">

        {/* ── ROW 1: Study Mode ─────────────────────────────────────────────────── */}
        <div className="border-b border-border pb-4">
          <button
            onClick={() => toggleSection("studyMode")}
            className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
          >
            <span>Study Mode</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("studyMode") ? "rotate-180" : ""}`} />
          </button>
          {openSections.has("studyMode") && (
            <div className="flex flex-wrap gap-2">
              {studyModes.map(mode => (
                <button
                  key={mode}
                  onClick={() => onStudyModeToggle(mode)}
                  className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all border ${selectedStudyModes.includes(mode)
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-background border-border text-muted-foreground hover:border-border"
                    }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── ROW 1: Stream ─────────────────────────────────────────────────────── */}
        <div className="border-b border-border pb-4">
          <button
            onClick={() => toggleSection("stream")}
            className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
          >
            <span>Stream</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("stream") ? "rotate-180" : ""}`} />
          </button>
          {openSections.has("stream") && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search stream..."
                  value={streamSearch}
                  onChange={e => setStreamSearch(e.target.value)}
                  className="w-full h-9 pl-9 pr-9 text-xs rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
                />
                {streamSearch && (
                  <button onClick={() => setStreamSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-secondary">
                    <X className="w-3 h-3 text-muted-foreground" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {filteredStreams.map(stream => (
                  <label key={stream} className="flex items-center gap-2.5 px-3 py-2 rounded-md cursor-pointer hover:bg-secondary transition-colors group">
                    <div className="relative flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={selectedStreams.includes(stream)}
                        onChange={e => { e.stopPropagation(); onStreamToggle(stream); }}
                        className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-border checked:border-primary checked:bg-primary transition-all"
                      />
                      <svg className="absolute h-2.5 w-2.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <span className="text-sm text-foreground group-hover:text-foreground truncate">{stream}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── ROW 1: Course / Degree ────────────────────────────────────────────── */}
        <div className="border-b border-border pb-4">
          <button
            onClick={() => toggleSection("courses")}
            className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
          >
            <span>Course / Degree</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("courses") ? "rotate-180" : ""}`} />
          </button>
          {openSections.has("courses") && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search course..."
                  value={courseSearch}
                  onChange={e => setCourseSearch(e.target.value)}
                  className="w-full h-9 pl-9 pr-9 text-xs rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
                />
                {courseSearch && (
                  <button onClick={() => setCourseSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-secondary">
                    <X className="w-3 h-3 text-muted-foreground" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                {filteredCourses.map(course => (
                  <button
                    key={course}
                    onClick={() => onCourseToggle(course)}
                    className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all border ${selectedCourses.includes(course)
                      ? "bg-accent text-white border-accent shadow-sm"
                      : "bg-background border-border text-muted-foreground hover:border-border"
                      }`}
                  >
                    {course}
                  </button>
                ))}
                {filteredCourses.length === 0 && (
                  <p className="text-xs text-muted-foreground py-2">No courses found</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── ROW 1: Specialisation ─────────────────────────────────────────────── */}
        <div className="border-b border-border pb-4">
          <button
            onClick={() => toggleSection("specialization")}
            className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
          >
            <span>Specialisation</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("specialization") ? "rotate-180" : ""}`} />
          </button>
          {openSections.has("specialization") && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search specialisation..."
                  value={specSearch}
                  onChange={e => setSpecSearch(e.target.value)}
                  className="w-full h-9 pl-9 pr-9 text-xs rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
                />
                {specSearch && (
                  <button onClick={() => setSpecSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-secondary">
                    <X className="w-3 h-3 text-muted-foreground" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {filteredSpecializations.map(spec => (
                  <button
                    key={spec}
                    onClick={() => onSpecializationToggle(spec)}
                    className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all border whitespace-nowrap ${selectedSpecializations.includes(spec)
                      ? "bg-emerald-500 text-white border-emerald-500"
                      : "bg-background border-border text-muted-foreground hover:border-border"
                      }`}
                  >
                    {spec}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── ROW 2: Country ────────────────────────────────────────────────────── */}
        <div className="border-b border-border pb-4">
          <button
            onClick={() => toggleSection("country")}
            className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
          >
            <span>Country</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("country") ? "rotate-180" : ""}`} />
          </button>
          {openSections.has("country") && (
            <div className="flex flex-wrap gap-2">
              {countries.map(country => (
                <button
                  key={country}
                  onClick={() => onCountryToggle(country)}
                  className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all border ${selectedCountries.includes(country)
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-background border-border text-muted-foreground hover:border-border"
                    }`}
                >
                  {country}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── ROW 2: State ──────────────────────────────────────────────────────── */}
        {(selectedCountries.length === 0 || selectedCountries.includes("India")) && (
          <div className="border-b border-border pb-4">
            <button
              onClick={() => toggleSection("state")}
              className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
            >
              <span>State</span>
              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("state") ? "rotate-180" : ""}`} />
            </button>
            {openSections.has("state") && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search state..."
                    value={stateSearch}
                    onChange={e => setStateSearch(e.target.value)}
                    className="w-full h-9 pl-9 pr-9 text-xs rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
                  />
                  {stateSearch && (
                    <button onClick={() => setStateSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-secondary">
                      <X className="w-3 h-3 text-muted-foreground" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 max-h-52 overflow-y-auto pr-1">
                  {filteredStates.map(state => (
                    <button
                      key={state}
                      onClick={() => onStateToggle(state)}
                      className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all border ${selectedStates.includes(state)
                        ? "bg-indigo-500 text-white border-indigo-500"
                        : "bg-background border-border text-muted-foreground hover:border-border"
                        }`}
                    >
                      {state}
                    </button>
                  ))}
                  {filteredStates.length === 0 && (
                    <p className="text-xs text-muted-foreground py-2">No states found</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ROW 2: District ───────────────────────────────────────────────────── */}
        {selectedStates.length > 0 && (
          <div className="border-b border-border pb-4">
            <button
              onClick={() => toggleSection("district")}
              className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
            >
              <span>District</span>
              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("district") ? "rotate-180" : ""}`} />
            </button>
            {openSections.has("district") && (
              <div className="flex flex-wrap gap-2 max-h-52 overflow-y-auto pr-1">
                {availableDistricts.map(district => (
                  <button
                    key={district}
                    onClick={() => onDistrictToggle(district)}
                    className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all border ${selectedDistricts.includes(district)
                      ? "bg-purple-500 text-white border-purple-500"
                      : "bg-background border-border text-muted-foreground hover:border-border"
                      }`}
                  >
                    {district}
                  </button>
                ))}
                {availableDistricts.length === 0 && (
                  <p className="text-xs text-muted-foreground py-2">No districts available for selected state(s)</p>
                )}
              </div>
            )}
          </div>
        )}


        {/* ── ROW 2: Fees ───────────────────────────────────────────────────────── */}
        <div className="border-b border-border pb-4">
          <button
            onClick={() => toggleSection("fee")}
            className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
          >
            <span>Fee Range</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("fee") ? "rotate-180" : ""}`} />
          </button>
          {openSections.has("fee") && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {feePresets.map(preset => (
                  <button
                    key={preset.value}
                    onClick={() => onFeesChange(
                      selectedFees.includes(preset.value)
                        ? selectedFees.filter(f => f !== preset.value)
                        : [...selectedFees, preset.value]
                    )}
                    className={`px-3 py-2 rounded-md text-[10px] font-bold transition-all border ${selectedFees.includes(preset.value)
                      ? "bg-amber-500 text-white border-amber-500"
                      : "bg-background border-border text-muted-foreground hover:border-border"
                      }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  defaultValue="50"
                  className="w-full h-1.5 bg-border rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex justify-between mt-1.5 text-[10px] text-muted-foreground font-medium">
                  <span>₹1L</span>
                  <span>₹50L+</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── ROW 3: More + State/Dist toggle ───────────────────────────────────── */}
        {/* Only show when India is selected and at least one state chosen */}
        {/* ── ROW 4: Accreditation ──────────────────────────────────────────────── */}
        <div className="border-b border-border pb-4">
          <button
            onClick={() => toggleSection("accreditation")}
            className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
          >
            <span>Accreditation</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("accreditation") ? "rotate-180" : ""}`} />
          </button>
          {openSections.has("accreditation") && (
            <div className="flex flex-wrap gap-2">
              {accreditations.map(acc => (
                <button
                  key={acc}
                  onClick={() => onAccreditationToggle(acc)}
                  className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all border ${selectedAccreditations.includes(acc)
                    ? "bg-teal-500 text-white border-teal-500"
                    : "bg-background border-border text-muted-foreground hover:border-border"
                    }`}
                >
                  {acc}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── ROW 4: Exam Accepted ──────────────────────────────────────────────── */}
        <div className="border-b border-border pb-4">
          <button
            onClick={() => toggleSection("exam")}
            className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
          >
            <span>Exam Accepted</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("exam") ? "rotate-180" : ""}`} />
          </button>
          {openSections.has("exam") && (
            <div className="flex flex-wrap gap-2">
              {exams.map(exam => (
                <button
                  key={exam}
                  onClick={() => onExamToggle(exam)}
                  className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all border ${selectedExams.includes(exam)
                    ? "bg-violet-500 text-white border-violet-500"
                    : "bg-background border-border text-muted-foreground hover:border-border"
                    }`}
                >
                  {exam}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── ROW 4: Institute Type ─────────────────────────────────────────────── */}
        <div className="pb-2">
          <button
            onClick={() => toggleSection("instituteType")}
            className="w-full flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors mb-3"
          >
            <span>Institute Type</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${openSections.has("instituteType") ? "rotate-180" : ""}`} />
          </button>
          {openSections.has("instituteType") && (
            <div className="flex flex-wrap gap-2">
              {instituteTypes.map(type => (
                <button
                  key={type}
                  onClick={() => onInstituteTypeToggle(type)}
                  className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all border ${selectedInstituteTypes.includes(type)
                    ? "bg-primary-light text-white border-primary-light"
                    : "bg-background border-border text-muted-foreground hover:border-border"
                    }`}
                >
                  {type}
                </button>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
