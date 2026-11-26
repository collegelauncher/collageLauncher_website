"use client";

import { useState, useMemo } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { 
  GraduationCap, Landmark, Coins, CheckCircle2, ChevronRight, 
  Sparkles, ArrowRight, X, AlertCircle, Search, HelpCircle, FileText, Info,
  MapPin, Globe, ExternalLink, Calendar, Loader2
} from "lucide-react";
import { collegeService } from "@/services/college.service";
import { scholarshipService, ScholarshipQueryParams } from "@/services/scholarship.service";
import { Scholarship } from "@/data/scholarships";
import { toast, Toaster } from "sonner";
import { Badge } from "@/components/shared/Badge";
import { useQuery } from "@tanstack/react-query";

export default function ScholarshipsPage() {
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [prefCountry, setPrefCountry] = useState("all");
  const [studyLevelFilter, setStudyLevelFilter] = useState("all");
  const [scholarshipTypeFilter, setScholarshipTypeFilter] = useState("all");
  const [fundingTypeFilter, setFundingTypeFilter] = useState("all");
  const [focusTypeFilter, setFocusTypeFilter] = useState("all");

  // Eligibility Matcher Inputs
  const [marks, setMarks] = useState(75);
  const [income, setIncome] = useState(5.0); // in Lakhs per annum
  const [category, setCategory] = useState("general");
  const [level, setLevel] = useState("ug");
  const [gender, setGender] = useState("all");
  const [stateName, setStateName] = useState("all");
  const [showMatchedOnly, setShowMatchedOnly] = useState(false);

  // Detail Modal & Guidance Form States
  const [selectedDetailsScholarship, setSelectedDetailsScholarship] = useState<Scholarship | null>(null);
  const [showGuidanceModal, setShowGuidanceModal] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"overview" | "eligibility" | "documents" | "faqs">("overview");

  // Guidance Lead Form Inputs
  const [gName, setGName] = useState("");
  const [gEmail, setGEmail] = useState("");
  const [gPhone, setGPhone] = useState("");
  const [gQualification, setGQualification] = useState("Bachelor's Degree");
  const [gPercentage, setGPercentage] = useState("");
  const [gIncome, setGIncome] = useState("");
  const [gCountry, setGCountry] = useState("India");
  const [gState, setGState] = useState("");
  const [gMessage, setGMessage] = useState("");
  const [submittingG, setSubmittingG] = useState(false);
  const [gErrors, setGErrors] = useState<Record<string, string>>({});

  // 1. Fetch Dynamic Filters & Metadata from Service
  const { data: filterMeta } = useQuery({
    queryKey: ["scholarship-filters"],
    queryFn: scholarshipService.getScholarshipFilters,
    staleTime: 1000 * 60 * 30, // 30 minutes
  });

  // 2. Fetch Dynamic College Filters (Backup for 36 Indian States & UTs)
  const { data: publicCollegeFilters } = useQuery({
    queryKey: ["public-filters"],
    queryFn: collegeService.getFilters,
    staleTime: 1000 * 60 * 30,
  });

  const allStates = useMemo(() => {
    const distMap = publicCollegeFilters?.data?.stateDistricts;
    if (distMap && typeof distMap === "object" && Object.keys(distMap).length > 0) {
      return Object.keys(distMap).sort((a, b) => a.localeCompare(b));
    }
    return filterMeta?.states || [];
  }, [publicCollegeFilters, filterMeta]);

  const allCountries = useMemo(() => {
    return filterMeta?.countries || [];
  }, [filterMeta]);

  // 3. Query Parameters for Dynamic Data Fetching
  const queryParams: ScholarshipQueryParams = useMemo(() => ({
    search: searchQuery,
    country: prefCountry,
    state: stateName,
    studyLevel: studyLevelFilter,
    type: scholarshipTypeFilter,
    fundingType: fundingTypeFilter,
    focusType: focusTypeFilter,
    marks,
    income,
    category,
    gender,
    showMatchedOnly
  }), [
    searchQuery, prefCountry, stateName, studyLevelFilter, scholarshipTypeFilter, 
    fundingTypeFilter, focusTypeFilter, marks, income, category, gender, showMatchedOnly
  ]);

  // 4. Fetch Filtered Scholarship Listings
  const { data: scholarships = [], isLoading } = useQuery({
    queryKey: ["scholarships", queryParams],
    queryFn: () => scholarshipService.getScholarships(queryParams),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Calculate Real-Time Counts for Hero Banner
  const stats = useMemo(() => {
    const total = scholarships.length;
    const meritCount = scholarships.filter(s => s.focusType === "Merit Based").length;
    const govtCount = scholarships.filter(s => s.type === "Government").length;
    const globalCount = scholarships.filter(s => s.type === "International").length;
    return { total, meritCount, govtCount, globalCount };
  }, [scholarships]);

  // Guidance Lead Submit
  const handleGuidanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!gName.trim()) newErrors.name = "Full name is required";
    if (!gEmail.trim()) {
      newErrors.email = "Email is required";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(gEmail)) {
        newErrors.email = "Invalid email address";
      }
    }
    if (!gPhone.trim()) {
      newErrors.phone = "Mobile number is required";
    } else {
      const cleanPhone = gPhone.replace(/\D/g, "");
      if (cleanPhone.length < 10) {
        newErrors.phone = "Must be a valid 10-digit number";
      }
    }
    if (!gPercentage.trim() || isNaN(Number(gPercentage)) || Number(gPercentage) < 0 || Number(gPercentage) > 100) {
      newErrors.percentage = "Enter a valid percentage (0-100)";
    }
    if (!gIncome.trim() || isNaN(Number(gIncome)) || Number(gIncome) < 0) {
      newErrors.income = "Enter a valid annual income (in Lakhs)";
    }
    if (!gCountry.trim()) newErrors.country = "Preferred country is required";

    if (Object.keys(newErrors).length > 0) {
      setGErrors(newErrors);
      toast.error("Please resolve the validation errors.");
      return;
    }

    setGErrors({});
    setSubmittingG(true);
    try {
      await collegeService.createLead({
        name: gName,
        email: gEmail,
        phone: gPhone,
        qualification: gQualification,
        percentage: gPercentage,
        income: gIncome,
        scholarship: selectedDetailsScholarship ? selectedDetailsScholarship.name : "General Scholarship Guidance",
        country: gCountry,
        location: gState || (stateName !== "all" ? stateName : "India"),
        message: gMessage,
        leadType: "Scholarship Guidance",
        source: "website"
      } as unknown as Parameters<typeof collegeService.createLead>[0]);
      
      toast.success("Guidance request registered! A scholarship advisor will contact you shortly.");
      setShowGuidanceModal(false);
      setGName("");
      setGEmail("");
      setGPhone("");
      setGPercentage("");
      setGIncome("");
      setGMessage("");
      setGErrors({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit inquiry. Please try again.");
    } finally {
      setSubmittingG(false);
    }
  };

  return (
    <div className="bg-secondary/35 min-h-screen text-foreground">
      <Toaster position="top-center" richColors />
      <PageHeader
        title="Scholarships & Higher Education Grants"
        subtitle="Explore verified merit awards, state tuition waivers, and premier international fellowships"
        breadcrumbs={[{ label: "Colleges", href: "/colleges" }, { label: "Scholarships" }]}
      />

      <Container className="py-12 lg:py-16 space-y-16">
        
        {/* TOP CARDS INTRO */}
        <section className="grid md:grid-cols-3 gap-6">
          <div className="bg-background border border-border p-6 rounded-2xl flex items-start gap-4 shadow-soft hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-primary">Merit Scholarships</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                  {stats.meritCount} Programs
                </span>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Awarded for academic excellence in 12th board exams, JEE, NEET, CUET, or international honors.
              </p>
            </div>
          </div>
          
          <div className="bg-background border border-border p-6 rounded-2xl flex items-start gap-4 shadow-soft hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <Landmark className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-primary">Government Schemes</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                  {stats.govtCount} Official
                </span>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Central NSP schemes, AICTE girl student grants, and 100% fee reimbursement schemes across all 36 Indian states.
              </p>
            </div>
          </div>

          <div className="bg-background border border-border p-6 rounded-2xl flex items-start gap-4 shadow-soft hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
              <Coins className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-primary">Global Study Grants</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  {stats.globalCount} Fellowships
                </span>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Fully funded awards for USA, UK, Canada, Australia, Germany, France, Ireland, Singapore & Japan.
              </p>
            </div>
          </div>
        </section>

        {/* INTERACTIVE ELIGIBILITY MATCHER WIDGET */}
        <section className="bg-background border border-border rounded-3xl p-8 lg:p-10 shadow-soft">
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent animate-pulse" />
                <h2 className="text-2xl font-bold text-primary">Interactive Scholarship Matcher</h2>
              </div>
              <span className="text-xs text-muted-foreground font-medium">
                Showing <strong className="text-primary font-bold">{scholarships.length}</strong> matching programs
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl">
              Enter your academic scores, family income, and domicile parameters below. Our match engine automatically checks criteria against verified government and institutional guidelines.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6 bg-secondary/30 border border-border rounded-2xl">
              {/* Study Level */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-primary">Target Study Level</label>
                <select 
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                >
                  <option value="ug">Undergraduate (UG)</option>
                  <option value="pg">Postgraduate (PG)</option>
                  <option value="phd">Doctorate (PhD)</option>
                </select>
              </div>

              {/* Marks Range */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-primary">
                  <span>Academics (Marks %)</span>
                  <span className="text-accent">{marks}%</span>
                </div>
                <input 
                  type="range"
                  min={50}
                  max={100}
                  step={1}
                  value={marks}
                  onChange={(e) => setMarks(parseInt(e.target.value))}
                  className="w-full h-1.5 rounded-lg bg-border accent-primary cursor-pointer mt-2"
                />
              </div>

              {/* Family Income */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-primary">
                  <span>Family Income (Per Annum)</span>
                  <span className="text-accent">{income === 15 ? "₹15L+" : `₹${income} Lakhs`}</span>
                </div>
                <input 
                  type="range"
                  min={1.0}
                  max={15.0}
                  step={0.5}
                  value={income}
                  onChange={(e) => setIncome(parseFloat(e.target.value))}
                  className="w-full h-1.5 rounded-lg bg-border accent-primary cursor-pointer mt-2"
                />
              </div>

              {/* Social Category */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-primary">Social Category</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                >
                  <option value="general">General</option>
                  <option value="obc">OBC</option>
                  <option value="sc/st">SC / ST</option>
                  <option value="female">Female Scholar</option>
                  <option value="minority">Minority Communities</option>
                </select>
              </div>

              {/* Gender */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-primary">Gender</label>
                <select 
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                >
                  <option value="all">All Genders</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              {/* Home State (All 36 States & UTs dynamically mapped) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-primary">Home State / Domicile</label>
                <select 
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                >
                  <option value="all">All States & UTs (All India)</option>
                  {allStates.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 justify-between pt-2">
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Toggle the filter button to strictly match your marks percentage, family income, and study level criteria.
              </p>
              <Button 
                variant={showMatchedOnly ? "primary" : "outline"}
                onClick={() => setShowMatchedOnly(!showMatchedOnly)}
                className="rounded-full h-10 px-6 font-bold flex items-center gap-2"
              >
                {showMatchedOnly ? "Showing Matched Only" : "Filter Matched Scholarships"}
                <CheckCircle2 className={`w-4 h-4 ${showMatchedOnly ? "text-white" : "text-muted-foreground"}`} />
              </Button>
            </div>
          </div>
        </section>

        {/* LISTINGS WITH SEARCH & ADVANCED FILTERS */}
        <section className="space-y-8">
          <div className="bg-background border border-border p-6 rounded-2xl shadow-soft space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-3">
              <h3 className="font-bold text-lg text-primary flex items-center gap-2">
                <Search className="w-5 h-5 text-accent" /> Search & Advanced Filters
              </h3>
              {(searchQuery || prefCountry !== "all" || studyLevelFilter !== "all" || scholarshipTypeFilter !== "all" || fundingTypeFilter !== "all" || focusTypeFilter !== "all") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setPrefCountry("all");
                    setStudyLevelFilter("all");
                    setScholarshipTypeFilter("all");
                    setFundingTypeFilter("all");
                    setFocusTypeFilter("all");
                  }}
                  className="text-xs text-accent font-semibold hover:underline"
                >
                  Reset Advanced Filters
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search Keywords */}
              <div className="md:col-span-2">
                <label className="text-xs font-bold text-primary block mb-1">Search Keywords</label>
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 pointer-events-none" />
                  <input 
                    type="text"
                    placeholder="Search by scholarship, state, country, or provider..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-9 pr-8 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                  />
                  {searchQuery && (
                    <button 
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 p-1 text-muted-foreground hover:text-foreground text-xs rounded-full hover:bg-gray-100 transition-colors"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic Preferred Country Dropdown */}
              <div>
                <label className="text-xs font-bold text-primary block mb-1">Preferred Country</label>
                <select 
                  value={prefCountry}
                  onChange={(e) => setPrefCountry(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                >
                  <option value="all">All Countries</option>
                  <option value="international">All International (Abroad)</option>
                  {allCountries.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Study Level Filter */}
              <div>
                <label className="text-xs font-bold text-primary block mb-1">Study Level</label>
                <select 
                  value={studyLevelFilter}
                  onChange={(e) => setStudyLevelFilter(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                >
                  <option value="all">All Levels</option>
                  <option value="ug">Undergraduate (UG)</option>
                  <option value="pg">Postgraduate (PG)</option>
                  <option value="phd">Doctorate (PhD)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Scholarship Type */}
              <div>
                <label className="text-xs font-bold text-primary block mb-1">Scholarship Type</label>
                <select 
                  value={scholarshipTypeFilter}
                  onChange={(e) => setScholarshipTypeFilter(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                >
                  <option value="all">All Types</option>
                  <option value="Government">Government Schemes</option>
                  <option value="Private">Private Foundations</option>
                  <option value="International">International Programs</option>
                </select>
              </div>

              {/* Funding Level */}
              <div>
                <label className="text-xs font-bold text-primary block mb-1">Funding Level</label>
                <select 
                  value={fundingTypeFilter}
                  onChange={(e) => setFundingTypeFilter(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                >
                  <option value="all">All Funding Types</option>
                  <option value="Fully Funded">Fully Funded</option>
                  <option value="Partially Funded">Partially Funded</option>
                </select>
              </div>

              {/* Focus Type */}
              <div>
                <label className="text-xs font-bold text-primary block mb-1">Focus Type</label>
                <select 
                  value={focusTypeFilter}
                  onChange={(e) => setFocusTypeFilter(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                >
                  <option value="all">All Focus Types</option>
                  <option value="Merit Based">Merit Based</option>
                  <option value="Need Based">Need Based</option>
                </select>
              </div>
            </div>
          </div>

          {/* LOADING STATE */}
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-background border border-border rounded-2xl p-6 space-y-4 animate-pulse">
                  <div className="flex justify-between items-center">
                    <div className="h-3 w-28 bg-muted rounded"></div>
                    <div className="h-4 w-16 bg-muted rounded-full"></div>
                  </div>
                  <div className="h-6 w-full bg-muted rounded"></div>
                  <div className="h-4 w-3/4 bg-muted rounded"></div>
                  <div className="space-y-2 py-3 border-y border-border">
                    <div className="h-3 w-full bg-muted rounded"></div>
                    <div className="h-3 w-4/5 bg-muted rounded"></div>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <div className="h-3 w-24 bg-muted rounded"></div>
                    <div className="h-4 w-20 bg-muted rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : scholarships.length === 0 ? (
            <div className="text-center py-16 bg-background border border-border rounded-2xl space-y-3">
              <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
              <h3 className="text-lg font-bold text-primary">No Matching Scholarships Found</h3>
              <p className="text-muted-foreground text-sm max-w-md mx-auto">
                No active scholarships fully match your current marks, income cap, and destination criteria. Try broadening the sliders or request our scholarship desk for special grants.
              </p>
              <Button 
                onClick={() => {
                  setSelectedDetailsScholarship(null);
                  setShowGuidanceModal(true);
                }}
                variant="outline"
                className="mt-2 rounded-full h-10 px-6 font-bold"
              >
                Request Custom Eligibility Report
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {scholarships.map((s) => (
                <div 
                  key={s.id} 
                  className="bg-background border border-border rounded-2xl p-6 flex flex-col justify-between hover:shadow-soft hover:border-primary/20 transition-all duration-300 relative group border-t-4 border-t-primary/20 hover:border-t-primary"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold truncate max-w-[150px]">
                        {s.provider}
                      </span>
                      <span className={`text-[9px] px-2.5 py-0.5 rounded-full border font-bold uppercase tracking-wider shrink-0 ${s.badgeColor}`}>
                        {s.type}
                      </span>
                    </div>

                    <h3 
                      onClick={() => {
                        setSelectedDetailsScholarship(s);
                        setActiveTab("overview");
                      }}
                      className="font-extrabold text-lg text-primary line-clamp-2 hover:text-accent transition-colors min-h-[56px] cursor-pointer"
                    >
                      {s.name}
                    </h3>

                    <div className="space-y-2 py-3 border-y border-border/80">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Grant Value:</span>
                        <span className="font-bold text-emerald-600 truncate max-w-[160px]">{s.amount}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Funding:</span>
                        <span className="font-semibold text-foreground">{s.fundingType}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-muted-foreground" /> State / Domicile:
                        </span>
                        <span className="font-semibold text-primary">
                          {s.state === "All" ? "All India" : s.state}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Globe className="w-3 h-3 text-muted-foreground" /> Country:
                        </span>
                        <span className="font-semibold text-foreground">{s.country}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between">
                    <span className="text-[10px] text-red-500 font-bold flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {s.deadline}
                    </span>
                    <button 
                      onClick={() => {
                        setSelectedDetailsScholarship(s);
                        setActiveTab("overview");
                      }}
                      className="text-xs text-primary font-bold hover:underline flex items-center gap-0.5"
                    >
                      View Details
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* CONSULTATION REDIRECT CTA */}
        <section className="bg-background border border-border rounded-3xl p-8 lg:p-12 shadow-soft grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Verified Scholarship Registry & Mentorship
            </div>
            <h2 className="text-3xl font-extrabold text-primary tracking-tight">Free Eligibility Profile Match & Guidance</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Never let tuition expenses hold back your education. Share your academic scores, target study destination, and family income. Our expert advisors will scan verified central portals, state departments, and top global university grants to prepare a tailored funding roadmap for you.
            </p>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="flex gap-2.5 text-xs text-foreground font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>100% free personalized match report</span>
              </div>
              <div className="flex gap-2.5 text-xs text-foreground font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Mentors for Statement of Purpose & Essays</span>
              </div>
              <div className="flex gap-2.5 text-xs text-foreground font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Guidance on Central NSP & State Portals</span>
              </div>
              <div className="flex gap-2.5 text-xs text-foreground font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Assistance with 0% interest education loans</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-gradient-to-br from-primary/5 via-primary/10 to-accent/5 border border-primary/20 rounded-2xl p-6 lg:p-8 text-center space-y-5">
            <h3 className="font-bold text-lg text-primary">Find Your Scholarship Match</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Submit your academic profile, preferred degrees, and country budget to our advisors. We will evaluate and schedule an advisory call.
            </p>
            <div className="pt-2">
              <Button 
                onClick={() => {
                  setSelectedDetailsScholarship(null);
                  setShowGuidanceModal(true);
                }}
                className="w-full rounded-full font-bold shadow-md shadow-primary/10 py-3 flex items-center justify-center gap-1.5 hover:scale-[1.02] transition-transform bg-primary hover:bg-primary-light text-white h-11"
              >
                Check Eligibility Now
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground">
              Response average: under 24 hours. Confidential & free.
            </p>
          </div>
        </section>

      </Container>

      {/* DETAIL MODAL WITH FAQ & APPLY ACTIONS */}
      {selectedDetailsScholarship && (
        <div className="fixed inset-0 z-[99998] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-6 md:p-8 border border-border max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedDetailsScholarship(null)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="space-y-6">
              <div>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold uppercase tracking-wider ${selectedDetailsScholarship.badgeColor}`}>
                  {selectedDetailsScholarship.type} • {selectedDetailsScholarship.fundingType}
                </span>
                <h3 className="text-xl md:text-2xl font-extrabold text-primary mt-2">
                  {selectedDetailsScholarship.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Offered by {selectedDetailsScholarship.provider}
                </p>
              </div>

              {/* Tabs navigation */}
              <div className="flex border-b border-border text-sm">
                <button 
                  onClick={() => setActiveTab("overview")}
                  className={`pb-2.5 px-3 font-bold border-b-2 -mb-[2px] transition-colors ${activeTab === "overview" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  Overview
                </button>
                <button 
                  onClick={() => setActiveTab("eligibility")}
                  className={`pb-2.5 px-3 font-bold border-b-2 -mb-[2px] transition-colors ${activeTab === "eligibility" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  Eligibility
                </button>
                <button 
                  onClick={() => setActiveTab("documents")}
                  className={`pb-2.5 px-3 font-bold border-b-2 -mb-[2px] transition-colors ${activeTab === "documents" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  Documents & Selection
                </button>
                <button 
                  onClick={() => setActiveTab("faqs")}
                  className={`pb-2.5 px-3 font-bold border-b-2 -mb-[2px] transition-colors ${activeTab === "faqs" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  FAQs
                </button>
              </div>

              {/* Tab contents */}
              <div className="space-y-4 min-h-[160px]">
                {activeTab === "overview" && (
                  <div className="space-y-3">
                    <p className="text-sm text-foreground leading-relaxed">
                      {selectedDetailsScholarship.description}
                    </p>
                    <div className="grid grid-cols-2 gap-4 bg-secondary/20 p-4 border border-border rounded-xl text-xs">
                      <div>
                        <span className="text-muted-foreground block">Grant Value / Benefits:</span>
                        <span className="font-bold text-emerald-600 text-sm mt-0.5 block">{selectedDetailsScholarship.amount}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Session Deadline:</span>
                        <span className="font-bold text-red-500 text-sm mt-0.5 block">{selectedDetailsScholarship.deadline}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Eligible State / Domicile:</span>
                        <span className="font-semibold text-primary mt-0.5 block">
                          {selectedDetailsScholarship.state === "All" ? "All States & UTs (All India)" : selectedDetailsScholarship.state}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Target Study Country:</span>
                        <span className="font-semibold text-primary mt-0.5 block">{selectedDetailsScholarship.country}</span>
                      </div>
                      <div className="col-span-2 pt-1 border-t border-border/50">
                        <span className="text-muted-foreground block">Official Portal Link:</span>
                        <a 
                          href={selectedDetailsScholarship.officialWebsite} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="font-bold text-accent hover:underline mt-0.5 inline-flex items-center gap-1"
                        >
                          Visit Official Website <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "eligibility" && (
                  <div className="space-y-3">
                    <p className="text-sm text-foreground leading-relaxed">
                      {selectedDetailsScholarship.eligibilityDesc}
                    </p>
                    <div className="grid grid-cols-2 gap-4 border border-border p-4 rounded-xl text-xs space-y-1">
                      <div>
                        <span className="text-muted-foreground block">Minimum Percentage Required:</span>
                        <span className="font-bold text-primary text-sm mt-0.5 block">{selectedDetailsScholarship.minMarks}%</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Family Income Cap:</span>
                        <span className="font-bold text-primary text-sm mt-0.5 block">
                          {selectedDetailsScholarship.maxIncome === 99.0 ? "No Income Bar" : `₹${selectedDetailsScholarship.maxIncome} Lakhs / annum`}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Target Social Category:</span>
                        <span className="font-bold text-primary mt-0.5 block capitalize">{selectedDetailsScholarship.categories.join(", ")}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Applicable Study Level:</span>
                        <span className="font-bold text-primary mt-0.5 block uppercase">{selectedDetailsScholarship.studyLevel.join(", ")}</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "documents" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="font-bold text-sm text-primary flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-accent" /> Required Documents
                      </h4>
                      <ul className="list-disc list-inside text-xs text-muted-foreground space-y-1">
                        {selectedDetailsScholarship.requiredDocuments.map((doc, idx) => (
                          <li key={idx}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="border-t border-border pt-3 space-y-1">
                      <h4 className="font-bold text-sm text-primary flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-accent" /> Selection Process
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {selectedDetailsScholarship.selectionProcess}
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === "faqs" && (
                  <div className="space-y-3.5">
                    {selectedDetailsScholarship.faqs.map((faq, idx) => (
                      <div key={idx} className="space-y-1 border-b border-border/60 pb-2.5 last:border-0">
                        <h4 className="font-bold text-xs text-primary flex items-start gap-1">
                          <HelpCircle className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          <span>{faq.q}</span>
                        </h4>
                        <p className="text-xs text-muted-foreground pl-5 leading-relaxed">{faq.a}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
                <Button 
                  onClick={() => {
                    if (selectedDetailsScholarship) {
                      setGCountry(selectedDetailsScholarship.country);
                      if (selectedDetailsScholarship.state && selectedDetailsScholarship.state !== "All") {
                        setGState(selectedDetailsScholarship.state);
                      }
                    }
                    setShowGuidanceModal(true);
                  }}
                  className="bg-primary hover:bg-primary-light text-white font-bold h-11 rounded-xl shadow-md flex-1 flex items-center justify-center gap-1.5"
                >
                  Apply with Advisor Guidance
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <a 
                  href={selectedDetailsScholarship.officialWebsite} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="h-11 rounded-xl border border-border font-bold text-xs text-primary hover:bg-secondary flex items-center justify-center px-6 transition-colors gap-1.5"
                >
                  Visit Official Portal
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GUIDANCE FORM MODAL */}
      {showGuidanceModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl p-6 md:p-8 border border-border max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => {
                setShowGuidanceModal(false);
                setGErrors({});
              }}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="space-y-4">
              <div>
                <Badge className="bg-primary/5 text-primary border border-primary/10 mb-1">
                  Advisory Support Desk
                </Badge>
                <h3 className="text-xl font-bold text-primary">
                  {selectedDetailsScholarship ? `Apply for Guidance: ${selectedDetailsScholarship.name}` : "Apply for Scholarship Guidance"}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                  Provide your academic scores and profile details. A senior scholar advisor will perform an eligibility check, explain application steps, and verify documents.
                </p>
              </div>

              <form onSubmit={handleGuidanceSubmit} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Full Name *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Rahul Sharma"
                      value={gName}
                      onChange={(e) => setGName(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${gErrors.name ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    />
                    {gErrors.name && (
                      <p className="text-[10px] text-red-500 font-semibold">{gErrors.name}</p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Email Address *</label>
                    <input 
                      type="email" 
                      placeholder="e.g. rahul@example.com"
                      value={gEmail}
                      onChange={(e) => setGEmail(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${gErrors.email ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    />
                    {gErrors.email && (
                      <p className="text-[10px] text-red-500 font-semibold">{gErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Mobile Number */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Mobile Number *</label>
                    <input 
                      type="tel" 
                      placeholder="e.g. +91 9876543210"
                      value={gPhone}
                      onChange={(e) => setGPhone(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${gErrors.phone ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    />
                    {gErrors.phone && (
                      <p className="text-[10px] text-red-500 font-semibold">{gErrors.phone}</p>
                    )}
                  </div>

                  {/* Current Qualification */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Current Qualification *</label>
                    <select 
                      value={gQualification}
                      onChange={(e) => setGQualification(e.target.value)}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="High School">High School (12th Passed)</option>
                      <option value="Bachelor's Degree">Bachelor&apos;s Degree (UG)</option>
                      <option value="Master's Degree">Master&apos;s Degree (PG)</option>
                      <option value="Doctorate">Doctorate (PhD)</option>
                      <option value="Other">Other Diploma / Polytechnic</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Percentage */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Academic Percentage (0-100) *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 85"
                      value={gPercentage}
                      onChange={(e) => setGPercentage(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${gErrors.percentage ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    />
                    {gErrors.percentage && (
                      <p className="text-[10px] text-red-500 font-semibold">{gErrors.percentage}</p>
                    )}
                  </div>

                  {/* Annual Income */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Annual Income (in Lakhs) *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 4.5"
                      value={gIncome}
                      onChange={(e) => setGIncome(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${gErrors.income ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    />
                    {gErrors.income && (
                      <p className="text-[10px] text-red-500 font-semibold">{gErrors.income}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Preferred Country */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Target Country for Study *</label>
                    <select 
                      value={gCountry}
                      onChange={(e) => setGCountry(e.target.value)}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="India">India</option>
                      {allCountries.filter(c => c !== "India").map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* State */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Home State / Domicile</label>
                    <select 
                      value={gState || (stateName !== "all" ? stateName : "")}
                      onChange={(e) => setGState(e.target.value)}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="">Select State</option>
                      {allStates.map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">Message (Optional)</label>
                  <textarea 
                    rows={3}
                    placeholder="Specify target course (e.g. B.Tech, MS in CS, MBA) or special guidance queries..."
                    value={gMessage}
                    onChange={(e) => setGMessage(e.target.value)}
                    className="w-full p-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={submittingG}
                  className="w-full h-11 bg-primary hover:bg-primary-light text-white font-bold rounded-xl shadow-md mt-2 flex items-center justify-center gap-1.5"
                >
                  {submittingG ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Submitting Inquiry...
                    </>
                  ) : (
                    <>
                      Submit for Guidance <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
