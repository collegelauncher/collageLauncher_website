"use client";

const STATE_DISTRICTS: Record<string, string[]> = {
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



/**
 * FilterWithAdsLayout — fully mobile-responsive
 * ─────────────────────────────────────────────
 * • Mobile  (< lg):  Filter card full-width, Ads banner below as horizontal strip
 * • Desktop (≥ lg):  Filter card left (flex-1) + Ads sidebar right (fixed width)
 */

import { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Grid, Cog, ChartBar, Stethoscope, FlaskRound,
  Calculator, Gavel, Search, SlidersHorizontal,
  ChevronRight, ChevronDown, Check,
} from "lucide-react";
// country-state-city replaced with lightweight Indian states dictionary for high Lighthouse performance
import { useClickOutside } from "@/hooks";
import { useQuery } from "@tanstack/react-query";
import { collegeService } from "@/services/college.service";
import { settingsService } from "@/services/settings.service";
import Link from "next/link";

/* ─────────────────────────── TABS ─────────────────────────── */
const FILTER_TABS = [
  { label: "All Colleges", value: "All", icon: Grid },
  { label: "Engineering", value: "Engineering", icon: Cog },
  { label: "Management", value: "Management", icon: ChartBar },
  { label: "Medical", value: "Medical", icon: Stethoscope },
  { label: "Science", value: "Science", icon: FlaskRound },
  { label: "Commerce", value: "Commerce", icon: Calculator },
  { label: "Law", value: "Law", icon: Gavel },
];

/* ─────────────────────────── OPTIONS ─────────────────────────── */
const STUDY_MODES = ["Select Mode", "On-Campus Degree", "Online Degree", "International Degree", "Distance Degree"];
const STREAMS = ["Select Stream", "Arts", "Management", "Engineering", "Science", "Commerce", "Computer", "Education", "Medical", "Pharmacy", "Law", "Architecture", "Paramedical", "Design", "Dental", "Hotel Management", "Mass Communication", "Vocational Courses", "Veterinary", "Animation", "Agriculture", "Aviation"];
const COURSES = ["Select Course", "B.Tech", "MBA", "MBBS", "LLB", "B.Sc", "M.Sc", "BCA", "MCA", "BBA", "B.Com", "M.Com", "B.Arch", "BDS", "B.Pharma"];
const SPECIALIZATIONS = ["Select Specialization", "Computer Science", "Mechanical", "Finance", "AI/ML", "Civil", "Electronics", "Data Science", "Biotechnology"];
const FEES = ["Select Fee Range", "Under 1L", "1L – 5L", "5L – 10L", "Above 10L"];
const EXAMS = ["Select Exam", "JEE Main", "NEET", "CAT", "CLAT", "GATE", "XAT", "MAT", "CUET"];
const INSTITUTE_TYPES = ["Select Type", "Government", "Private", "Deemed", "Central University"];
const ACCREDITATIONS = ["Select Accreditation", "NAAC A++", "NAAC A+", "NAAC A", "NBA", "AICTE", "UGC"];
const LEVELS = ["Select Level", "UG", "PG"];

const STREAM_COURSES: Record<string, string[]> = {
  "Engineering": ["B.Tech", "M.Tech", "MCA", "BCA"],
  "Management": ["MBA", "BBA", "PGDM"],
  "Medical": ["MBBS", "BDS", "B.Pharma"],
  "Science": ["B.Sc", "M.Sc"],
  "Commerce": ["B.Com", "M.Com"],
  "Law": ["LLB", "LLM"],
};

const COURSE_SPECIALIZATIONS: Record<string, string[]> = {
  "B.Tech": ["Computer Science", "Mechanical", "Civil", "Electronics", "Information Technology", "AI/ML"],
  "M.Tech": ["Computer Science", "Mechanical", "Civil", "AI/ML"],
  "MBA": ["Finance", "Marketing", "HR", "Operations", "IT"],
  "BBA": ["Finance", "Marketing", "HR"],
  "B.Sc": ["Physics", "Chemistry", "Mathematics", "Computer Science", "Biotechnology"],
  "M.Sc": ["Physics", "Chemistry", "Mathematics", "Computer Science", "Biotechnology"],
  "MCA": ["Software Engineering", "Data Science", "Cloud Computing"],
  "BCA": ["General", "Mobile Applications", "Web Development"],
  "MBBS": ["General Medicine", "Pediatrics", "Surgery"],
  "BDS": ["Orthodontics", "Prosthodontics", "Oral Surgery"],
};

/* ─────────────────────────── CUSTOM DROPDOWN ─────────────────────────── */
type SelectOption = { label: string; value: string } | string;

function FilterSelect({
  label, options = [], value, onChange, disabled, placeholder,
}: {
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const normalized = useMemo(
    () => (options || []).map((o) => {
      if (!o) return { label: "", value: "" };
      if (typeof o === "string") return { label: o, value: o };
      return { label: typeof o.label === "string" ? o.label : (o.value || ""), value: typeof o.value === "string" ? o.value : (o.label || "") };
    }),
    [options],
  );

  const displayLabel = useMemo(() => {
    if (!value) return placeholder ?? "Select";
    const found = normalized.find((o) => o.value === value);
    return found ? (found.label || found.value) : placeholder ?? "Select";
  }, [normalized, value, placeholder]);

  const isPlaceholderShown = useMemo(() => {
    if (!value) return true;
    const found = normalized.find((o) => o.value === value);
    const labelStr = found?.label || "";
    return labelStr.startsWith("Select") || labelStr === "";
  }, [normalized, value]);

  useClickOutside(wrapRef, () => setOpen(false), open);

  return (
    <div ref={wrapRef} className="relative">
      <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        className={`w-full h-11 rounded-xl border px-3 pr-9 text-sm text-left flex items-center transition-all bg-secondary ${open ? "border-primary ring-2 ring-primary-100 bg-background" : "border-border"} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-border"} ${isPlaceholderShown ? "text-muted-foreground" : "text-foreground font-semibold"}`}
      >
        <span className="truncate flex-1">{displayLabel}</span>
        <ChevronDown
          className={`absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <ul
          className="absolute left-0 right-0 top-full mt-1.5 rounded-xl shadow-2xl border border-slate-200 overflow-y-auto py-1.5"
          style={{ backgroundColor: "#ffffff", color: "#0f172a", maxHeight: 240, zIndex: 99999 }}
        >
          {normalized.map((opt, idx) => {
            const isSelected = Boolean(value) && opt.value === value && opt.value !== "";
            const labelText = typeof opt?.label === "string" ? opt.label : "";
            const isPlaceholderOpt = labelText.startsWith("Select");
            return (
              <li
                key={opt.value || idx}
                onClick={() => { onChange(opt.value); setOpen(false); }}
                style={{
                  backgroundColor: isSelected ? "#f1f5f9" : "#ffffff",
                  color: isPlaceholderOpt ? "#94a3b8" : "#0f172a",
                  fontWeight: isSelected ? 700 : 600,
                }}
                className="px-4 py-2.5 text-sm cursor-pointer transition-colors hover:bg-slate-100"
              >
                {labelText}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function getAdImgUrl(url?: string): string {
  if (!url || typeof url !== "string" || !url.trim()) return "/right_ads.jpg";
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) return trimmed;
  if (trimmed.startsWith("/uploads/") || trimmed.startsWith("uploads/")) {
    const backendBase = (
      process.env.NEXT_PUBLIC_API_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://lightseagreen-deer-821963.hostingersite.com/api"
        : "http://localhost:5000/api")
    ).replace(/\/api\/?$/, "");
    return `${backendBase}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
  }
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

/* ─────────────────────────── SIDEBAR ADS (desktop) ─────────────────────────── */
function SidebarAdsBanner({ mode }: { mode: "sidebar" | "banner" }) {
  const { data: settings } = useQuery({
    queryKey: ["public-general-settings"],
    queryFn: settingsService.getGeneralSettings,
  });

  const rawImg = settings?.homeSidebarAdImg;
  const adImg = getAdImgUrl(rawImg);
  const adUrl = settings?.homeSidebarAdUrl ?? "/apply";

  /* ── Desktop sidebar (shown only on lg+) ── */
  if (mode === "sidebar") {
    return (
      <aside className="hidden lg:flex flex-col w-[260px] xl:w-[300px] shrink-0 self-stretch">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl h-full min-h-[520px] bg-gradient-to-b from-primary-topbar to-primary flex flex-col justify-between">

          {/* Sponsored badge */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 bg-yellow-400/95 text-black text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md pointer-events-none">
            <span className="w-1.5 h-1.5 rounded-full bg-black/40 inline-block" />
            Sponsored
          </div>

          {/* Ambient glows */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-400/20 rounded-full blur-2xl z-10 pointer-events-none" />
          <div className="absolute bottom-8 left-0 w-24 h-24 bg-accent/15 rounded-full blur-2xl z-10 pointer-events-none" />

          {/* Ad image */}
          <div className="relative w-full flex-1 min-h-[440px] overflow-hidden">
            <img
              src={adImg}
              alt="Featured Advertisement"
              className="w-full h-full object-cover object-center absolute inset-0"
              onError={(e) => {
                const target = e.currentTarget;
                target.srcset = "";
                if (target.src !== window.location.origin + "/right_ads.jpg") {
                  target.src = "/right_ads.jpg";
                }
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary-topbar/70 via-transparent to-transparent z-10 pointer-events-none" />
          </div>

          {/* CTA */}
          <div className="relative z-20 p-4">
            {adUrl ? (
              <Link href={adUrl}>
                <button className="w-full bg-accent hover:bg-accent-hover active:scale-95 transition-all text-white text-sm font-semibold py-2.5 rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer">
                  <span>Learn More</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </Link>
            ) : (
              <button className="w-full bg-accent hover:bg-accent-hover active:scale-95 transition-all text-white text-sm font-semibold py-2.5 rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-default">
                <span>Learn More</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    );
  }

  /* ── Mobile banner (shown only below lg) ── */
  return (
    <div className="lg:hidden mt-4 relative overflow-hidden rounded-2xl border border-white/10 shadow-xl bg-gradient-to-r from-primary-topbar to-primary">
      {/* Sponsored badge */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 bg-yellow-400/95 text-black text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md pointer-events-none">
        <span className="w-1.5 h-1.5 rounded-full bg-black/40 inline-block" />
        Sponsored
      </div>

      {/* Horizontal layout: image left, CTA right */}
      <div className="flex items-stretch min-h-[120px]">
        {/* Image */}
        <div className="relative w-32 sm:w-48 shrink-0 min-h-[120px] overflow-hidden">
          <img
            src={adImg}
            alt="Featured Advertisement"
            className="w-full h-full object-cover object-center absolute inset-0 rounded-l-2xl"
            onError={(e) => {
              const target = e.currentTarget;
              target.srcset = "";
              if (target.src !== window.location.origin + "/right_ads.jpg") {
                target.src = "/right_ads.jpg";
              }
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-primary-topbar/30 z-10 pointer-events-none" />
        </div>

        {/* Text + CTA */}
        <div className="flex-1 flex flex-col justify-center px-4 py-4 gap-3">
          <p className="text-white/70 text-xs font-medium uppercase tracking-widest">Featured Ad</p>
          <p className="text-white text-sm sm:text-base font-semibold leading-snug">
            Discover top-ranked colleges near you
          </p>
          {adUrl ? (
            <Link href={adUrl}>
              <button className="self-start bg-accent hover:bg-accent-hover active:scale-95 transition-all text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer">
                Learn More
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </Link>
          ) : (
            <button className="self-start bg-accent hover:bg-accent-hover active:scale-95 transition-all text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg flex items-center gap-1.5 cursor-default">
              Learn More
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════ MAIN LAYOUT ═══════════════════════════ */
export function FilterWithAdsLayout() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("All Colleges");
  const [showAdvanced, setShowAdvanced] = useState(!false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  useClickOutside(moreRef, () => setMoreOpen(false), moreOpen);

  const [filters, setFilters] = useState({
    studyMode: "", stream: "", course: "", specialization: "", level: "",
    fee: "", exam: "", instituteType: "", accreditation: "",
    country: "IN", state: "", city: "",
  });

  // Fetch dynamic filters from backend API
  const { data: publicFiltersResponse } = useQuery({
    queryKey: ["public-filters"],
    queryFn: collegeService.getFilters,
  });

  const apiFilters = useMemo(() => publicFiltersResponse?.data || {}, [publicFiltersResponse]);

  // Dynamic filter arrays with static fallbacks
  const studyModes = useMemo(() => {
    const modes = apiFilters.studyModesHome || [];
    return modes.length > 0 ? ["Select Mode", ...modes] : STUDY_MODES;
  }, [apiFilters.studyModesHome]);

  const streams = useMemo(() => {
    const val = apiFilters.streams || [];
    return val.length > 0 ? ["Select Stream", ...val] : STREAMS;
  }, [apiFilters.streams]);

  const courses = useMemo(() => {
    const rawCourses = apiFilters.courses || [];
    const baseCourses = rawCourses.length > 0 ? rawCourses : COURSES.filter((c: string) => c !== "Select Course");
    if (!filters.stream || filters.stream === "Select Stream") {
      return ["Select Course", ...baseCourses];
    }
    const allowed = STREAM_COURSES[filters.stream];
    if (!allowed) return ["Select Course", ...baseCourses];
    const filtered = baseCourses.filter((c: any) => allowed.includes(c));
    return ["Select Course", ...filtered];
  }, [apiFilters.courses, filters.stream]);

  const specializations = useMemo(() => {
    const rawSpecs = apiFilters.specializations || [];
    const baseSpecs = rawSpecs.length > 0 ? rawSpecs : SPECIALIZATIONS.filter((s: string) => s !== "Select Specialization");
    if (!filters.course || filters.course === "Select Course") {
      return ["Select Specialization", ...baseSpecs];
    }
    const allowed = COURSE_SPECIALIZATIONS[filters.course];
    if (!allowed) return ["Select Specialization", ...baseSpecs];
    const filtered = baseSpecs.filter((s: any) => allowed.some((a: string) => s.toLowerCase().includes(a.toLowerCase()) || a.toLowerCase().includes(s.toLowerCase())));
    return ["Select Specialization", ...filtered];
  }, [apiFilters.specializations, filters.course]);

  const fees = useMemo(() => {
    const val = apiFilters.feesHome || [];
    return val.length > 0 ? ["Select Fee Range", ...val] : FEES;
  }, [apiFilters.feesHome]);

  const exams = useMemo(() => {
    const val = apiFilters.exams || [];
    return val.length > 0 ? ["Select Exam", ...val] : EXAMS;
  }, [apiFilters.exams]);

  const instituteTypes = useMemo(() => {
    const val = apiFilters.instituteTypes || [];
    return val.length > 0 ? ["Select Type", ...val] : INSTITUTE_TYPES;
  }, [apiFilters.instituteTypes]);

  const accreditations = useMemo(() => {
    const val = apiFilters.accreditations || [];
    return val.length > 0 ? ["Select Accreditation", ...val] : ACCREDITATIONS;
  }, [apiFilters.accreditations]);

  const { mainTabs, moreTabs } = useMemo(() => {
    const apiStreams = apiFilters.streams || [];
    
    const iconMap: Record<string, any> = {
      "Engineering": Cog,
      "Management": ChartBar,
      "Medical": Stethoscope,
      "Science": FlaskRound,
      "Commerce": Calculator,
      "Law": Gavel
    };

    const mainList = ["All Colleges", "Engineering", "Management", "Medical", "Science", "Commerce", "Law"];
    
    const main = [
      { label: "All Colleges", value: "All", icon: Grid },
      { label: "Engineering", value: "Engineering", icon: Cog },
      { label: "Management", value: "Management", icon: ChartBar },
      { label: "Medical", value: "Medical", icon: Stethoscope },
      { label: "Science", value: "Science", icon: FlaskRound },
      { label: "Commerce", value: "Commerce", icon: Calculator },
      { label: "Law", value: "Law", icon: Gavel },
    ];
    
    const more: string[] = [];
    apiStreams.forEach((stream: string) => {
      if (stream === "All Colleges" || stream === "All") return;
      if (!mainList.includes(stream)) {
        more.push(stream);
      }
    });

    return { mainTabs: main, moreTabs: more };
  }, [apiFilters.streams]);



    const allCountries = useMemo(() => [{ name: "India", isoCode: "IN" }], []);

  const allStatesList = useMemo(() => {
    const apiStates = Array.isArray(apiFilters.states) ? apiFilters.states : [];
    const mapStates = Object.keys(STATE_DISTRICTS);
    return Array.from(new Set([...apiStates, ...mapStates])).filter(Boolean).sort();
  }, [apiFilters.states]);

  const allCitiesList = useMemo(() => {
    if (!filters.state || typeof filters.state !== "string") return [];
    
    const stateVal = filters.state.toLowerCase().trim();
    const apiDistricts = (apiFilters.stateDistricts && (apiFilters.stateDistricts[filters.state] || apiFilters.stateDistricts[stateVal])) || [];
    const mapKey = Object.keys(STATE_DISTRICTS).find(k => k.toLowerCase() === stateVal) || filters.state;
    const mapCities = STATE_DISTRICTS[mapKey] || STATE_DISTRICTS[filters.state] || [];

    return Array.from(new Set([...apiDistricts, ...mapCities])).filter(Boolean).sort();
  }, [apiFilters.stateDistricts, filters.state]);

  const isDefault = (v: any) => !v || typeof v !== "string" || v.startsWith("Select");

  const hasActiveFilters = () =>
    activeTab !== "All Colleges" ||
    Object.entries(filters).some(([k, v]) => k === "country" ? v !== "IN" : !isDefault(v));

  const handleFilterChange = (key: string, value: string) => {
    if (key === "country") setFilters((p) => ({ ...p, country: value, state: "", city: "" }));
    else if (key === "state") setFilters((p) => ({ ...p, state: value, city: "" }));
    else if (key === "stream") setFilters((p) => ({ ...p, stream: isDefault(value) ? "" : value, course: "", specialization: "" }));
    else if (key === "course") setFilters((p) => ({ ...p, course: isDefault(value) ? "" : value, specialization: "" }));
    else setFilters((p) => ({ ...p, [key]: isDefault(value) ? "" : value }));
  };

  const handleClearAll = () => {
    setActiveTab("All Colleges");
    setFilters({
      studyMode: "", stream: "", course: "", specialization: "", level: "",
      fee: "", exam: "", instituteType: "", accreditation: "",
      country: "IN", state: "", city: "",
    });
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (activeTab !== "All Colleges") params.set("category", activeTab);
    Object.entries(filters).forEach(([k, v]) => { if (v && !isDefault(v)) params.set(k, v); });
    router.push(`/colleges?${params.toString()}`);
  };

  return (
    <section className="relative py-8 sm:py-12 lg:py-16 px-4 sm:px-6 bg-gradient-to-r from-primary-topbar to-primary">
      {/* Background texture */}
      <div
        className="absolute inset-0 opacity-5 bg-cover bg-right"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1920')" }}
      />

      <div className="relative container mx-auto">

        {/* ── Heading ── */}
        <div className="mb-5 sm:mb-6">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
            Find Your <span className="text-yellow-400">Perfect College</span>
          </h2>
          <p className="text-muted-foreground mt-1.5 text-sm sm:text-base lg:text-lg">
            Use our advanced filters to discover colleges that match your preferences.
          </p>
        </div>

        {/* ── Two-column: Filter card + Ads (desktop) / Stacked (mobile) ── */}
        <div className="flex flex-col lg:flex-row gap-5 lg:items-stretch">

          {/* ── Filter Card ── */}
          <div className="flex-1 min-w-0 bg-background rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8">

            {/* Category Tabs — horizontally scrollable on mobile */}
            <div className={`flex gap-1.5 sm:gap-2 items-center border-b border-border pb-3 sm:pb-4 mb-4 sm:mb-6 no-scrollbar -mx-1 px-1 relative ${moreOpen ? "overflow-visible" : "overflow-x-auto"}`}>
              {mainTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.label;
                return (
                  <button
                    key={tab.label}
                    onClick={() => {
                      setActiveTab(tab.label);
                      setMoreOpen(false);
                    }}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 ${isActive ? "bg-primary-900 text-white" : "text-muted-foreground hover:text-black hover:bg-secondary"}`}
                  >
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}

              {/* More Tab */}
              {moreTabs.length > 0 && (
                <div ref={moreRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setMoreOpen((o) => !o)}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                      !["All Colleges", "Engineering", "Management", "Medical", "Science", "Commerce", "Law"].includes(activeTab)
                        ? "bg-primary-900 text-white"
                        : "text-muted-foreground hover:text-black hover:bg-secondary"
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                    <span>
                      {!["All Colleges", "Engineering", "Management", "Medical", "Science", "Commerce", "Law"].includes(activeTab)
                        ? activeTab
                        : "More"}
                    </span>
                    <ChevronDown className={`h-3 w-3 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
                  </button>
                  
                  {moreOpen && (
                    <ul className="absolute left-0 sm:right-0 sm:left-auto mt-1 bg-white border border-border rounded-xl shadow-lg z-[99999] py-1 max-h-60 overflow-y-auto min-w-[160px]">
                      {moreTabs.map((stream) => {
                        const isSelected = activeTab === stream;
                        return (
                          <li
                            key={stream}
                            onClick={() => {
                              setActiveTab(stream);
                              setMoreOpen(false);
                            }}
                            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm cursor-pointer hover:bg-secondary transition-colors ${
                              isSelected ? "text-primary font-bold bg-primary/5" : "text-foreground"
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3 text-primary shrink-0" />}
                            {!isSelected && <span className="w-3 shrink-0" />}
                            {stream}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Main Filters — 2 cols on mobile, 2 on tablet, 4 on desktop */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
              <FilterSelect
                label="Study Mode" options={studyModes}
                value={filters.studyMode || "Select Mode"}
                onChange={(v) => handleFilterChange("studyMode", v)}
              />
              <FilterSelect
                label="Stream" options={streams}
                value={filters.stream || "Select Stream"}
                onChange={(v) => handleFilterChange("stream", v)}
              />
              <FilterSelect
                label="Courses / Degree" options={courses}
                value={filters.course || "Select Course"}
                onChange={(v) => handleFilterChange("course", v)}
              />
              <FilterSelect
                label="Specialization" options={specializations}
                value={filters.specialization || "Select Specialization"}
                onChange={(v) => handleFilterChange("specialization", v)}
              />
              <FilterSelect
                label="Program Level" options={LEVELS}
                value={filters.level || "Select Level"}
                onChange={(v) => handleFilterChange("level", v)}
              />
              <FilterSelect
                label="Fee" options={fees}
                value={filters.fee || "Select Fee Range"}
                onChange={(v) => handleFilterChange("fee", v)}
              />
              <FilterSelect
                label="Exam Accepted" options={exams}
                value={filters.exam || "Select Exam"}
                onChange={(v) => handleFilterChange("exam", v)}
              />
              <FilterSelect
                label="Institute Type" options={instituteTypes}
                value={filters.instituteType || "Select Type"}
                onChange={(v) => handleFilterChange("instituteType", v)}
              />
              <FilterSelect
                label="Accreditation" options={accreditations}
                value={filters.accreditation || "Select Accreditation"}
                onChange={(v) => handleFilterChange("accreditation", v)}
              />
            </div>

            {/* Advanced: Location — 1 col on mobile, 3 cols on md+ */}
            {showAdvanced && (
              <div className="mt-5 pt-4 border-t border-border">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3 sm:mb-4">
                  Location Preferences
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5">
                  <FilterSelect
                    label="Country"
                    options={allCountries.map((c) => ({ label: c.name, value: c.isoCode }))}
                    value={filters.country}
                    onChange={(v) => handleFilterChange("country", v)}
                    placeholder="Select Country"
                  />
                  <FilterSelect
                    label="Preferred State"
                    options={[{ label: "Select State", value: "" }, ...allStatesList.map((st) => ({ label: (typeof st === "string" ? st : st?.name || st), value: (typeof st === "string" ? st : st?.name || st) }))]}
                    value={filters.state}
                    onChange={(v) => handleFilterChange("state", v)}
                    disabled={allStatesList.length === 0}
                    placeholder="Select State"
                  />
                  <FilterSelect
                    label="City"
                    options={[{ label: "Select City", value: "" }, ...allCitiesList.map((ct) => ({ label: (typeof ct === "string" ? ct : ct?.name || ct), value: (typeof ct === "string" ? ct : ct?.name || ct) }))]}
                    value={filters.city}
                    onChange={(v) => handleFilterChange("city", v)}
                    disabled={allCitiesList.length === 0}
                    placeholder="Select City"
                  />
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mt-5 pt-4 border-t border-border">
              <div className="flex items-center gap-3 sm:gap-4 text-sm flex-wrap">
                {hasActiveFilters() && (
                  <button
                    onClick={handleClearAll}
                    className="text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors text-xs sm:text-sm"
                  >
                    <span className="text-muted-foreground">✕</span> Clear All
                  </button>
                )}
                <button
                  onClick={() => setShowAdvanced((p) => !p)}
                  className="text-primary font-medium flex items-center gap-1 hover:text-primary transition-colors text-xs sm:text-sm"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  {showAdvanced ? "Hide" : "Advanced"} Filters
                  <ChevronRight className={`h-3 w-3 sm:h-3.5 sm:w-3.5 transition-transform ${showAdvanced ? "rotate-90" : ""}`} />
                </button>
              </div>

              <button
                onClick={handleSearch}
                className="bg-accent text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-accent-hover active:scale-95 transition-all w-full sm:w-auto justify-center text-sm sm:text-base"
              >
                <Search className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>Search Colleges</span>
              </button>
            </div>
          </div>

          {/* ── Ads Sidebar (desktop only) ── */}
          <SidebarAdsBanner mode="sidebar" />
        </div>

        {/* ── Ads Banner (mobile only, below filter card) ── */}
        <SidebarAdsBanner mode="banner" />

      </div>
    </section>
  );
}