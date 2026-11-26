import { State } from "country-state-city";
import { useState, useMemo, useEffect } from "react";
import { College } from "@/types";

export type SortOption = "ranking" | "rating" | "fees-low" | "fees-high";
export type ViewMode = "grid" | "list";

interface UseCollegeFiltersProps {
  initialColleges: College[];
  initialCategory?: string;
  initialSearch?: string;
  initialStudyMode?: string;
  initialCourse?: string;
  initialStream?: string;
  initialSpecialization?: string;
  initialCountry?: string;
  initialFee?: string;
  initialExam?: string;
  initialInstituteType?: string;
  initialLevel?: string;
  initialState?: string;
  initialCity?: string;
}
const STREAMS = [
  "Arts", "Management", "Engineering", "Science", "Commerce",
  "Computer", "Education", "Medical", "Pharmacy", "Law",
  "Architecture", "Paramedical", "Design", "Dental",
  "Hotel Management", "Mass Communication", "Vocational Courses",
  "Veterinary", "Animation", "Agriculture", "Aviation"
];

function normalizeStreamName(name: string): string {
  if (!name) return "";
  const found = STREAMS.find(s => s.toLowerCase() === name.toLowerCase());
  return found || (name.charAt(0).toUpperCase() + name.slice(1).toLowerCase());
}

const COURSE_PATTERNS: Record<string, { aliases: string[], regex: RegExp }> = {
  "btech": {
    aliases: ["b.tech", "btech", "bachelor of technology", "b.e", "b.e.", "be"],
    regex: /\b(b\.?\s*tech|btech|b\.?\s*e\.?|bachelor\s+of\s+technology|bachelor\s+of\s+engineering)\b/i
  },
  "mtech": {
    aliases: ["m.tech", "mtech", "master of technology", "m.e", "m.e.", "me"],
    regex: /\b(m\.?\s*tech|mtech|m\.?\s*e\.?|master\s+of\s+technology|master\s+of\s+engineering)\b/i
  },
  "bsc": {
    aliases: ["b.sc", "bsc", "bachelor of science", "b.sc."],
    regex: /\b(b\.?\s*sc\.?|bsc|bachelor\s+of\s+science)\b/i
  },
  "msc": {
    aliases: ["m.sc", "msc", "master of science", "m.sc."],
    regex: /\b(m\.?\s*sc\.?|msc|master\s+of\s+science)\b/i
  },
  "bcom": {
    aliases: ["b.com", "bcom", "bachelor of commerce", "b.com."],
    regex: /\b(b\.?\s*com\.?|bcom|bachelor\s+of\s+commerce)\b/i
  },
  "mcom": {
    aliases: ["m.com", "mcom", "master of commerce", "m.com."],
    regex: /\b(m\.?\s*com\.?|mcom|master\s+of\s+commerce)\b/i
  },
  "ba": {
    aliases: ["b.a", "ba", "bachelor of arts", "b.a."],
    regex: /\b(b\.?\s*a\.?|ba|bachelor\s+of\s+arts)\b/i
  },
  "ma": {
    aliases: ["m.a", "ma", "master of arts", "m.a."],
    regex: /\b(m\.?\s*a\.?|ma|master\s+of\s+arts)\b/i
  },
  "bba": {
    aliases: ["bba", "b.b.a", "bachelor of business administration", "bms"],
    regex: /\b(b\.?\s*b\.?\s*a\.?|bba|bachelor\s+of\s+business\s+administration|bms)\b/i
  },
  "mba": {
    aliases: ["mba", "m.b.a", "master of business administration", "pgdm"],
    regex: /\b(m\.?\s*b\.?\s*a\.?|mba|master\s+of\s+business\s+administration|pgdm)\b/i
  },
  "mbbs": {
    aliases: ["mbbs", "m.b.b.s", "bachelor of medicine and bachelor of surgery"],
    regex: /\b(m\.?\s*b\.?\s*b\.?\s*s\.?|mbbs|bachelor\s+of\s+medicine)\b/i
  },
  "bds": {
    aliases: ["bds", "b.d.s", "bachelor of dental surgery"],
    regex: /\b(b\.?\s*d\.?\s*s\.?|bds|bachelor\s+of\s+dental\s+surgery)\b/i
  },
  "llb": {
    aliases: ["llb", "ll.b", "bachelor of law", "bachelor of laws", "ba llb", "bba llb"],
    regex: /\b(l\.?l\.?\s*b\.?|llb|bachelor\s+of\s+laws?|ba\s+llb|bba\s+llb)\b/i
  },
  "barch": {
    aliases: ["b.arch", "barch", "bachelor of architecture"],
    regex: /\b(b\.?\s*arch\.?|barch|bachelor\s+of\s+architecture)\b/i
  },
  "bpharma": {
    aliases: ["b.pharma", "bpharma", "b.pharm", "bpharm", "bachelor of pharmacy"],
    regex: /\b(b\.?\s*pharm[a]?\.?|bpharma|bpharm|bachelor\s+of\s+pharmacy)\b/i
  },
  "bca": {
    aliases: ["bca", "b.c.a", "bachelor of computer applications"],
    regex: /\b(b\.?\s*c\.?\s*a\.?|bca|bachelor\s+of\s+computer\s+applications)\b/i
  },
  "mca": {
    aliases: ["mca", "m.c.a", "master of computer applications"],
    regex: /\b(m\.?\s*c\.?\s*a\.?|mca|master\s+of\s+computer\s+applications)\b/i
  },
  "bed": {
    aliases: ["b.ed", "bed", "bachelor of education", "b.ed."],
    regex: /\b(b\.?\s*ed\.?|bed|bachelor\s+of\s+education)\b/i
  },
  "llm": {
    aliases: ["llm", "ll.m", "master of law", "master of laws"],
    regex: /\b(l\.?l\.?\s*m\.?|llm|master\s+of\s+laws?)\b/i
  },
  "phd": {
    aliases: ["phd", "ph.d", "doctor of philosophy", "doctorate"],
    regex: /\b(ph\.?\s*d\.?|phd|doctorate|doctor\s+of\s+philosophy)\b/i
  },
  "bdes": {
    aliases: ["b.des", "bdes", "bachelor of design"],
    regex: /\b(b\.?\s*des\.?|bdes|bachelor\s+of\s+design)\b/i
  },
  "mdes": {
    aliases: ["m.des", "mdes", "master of design"],
    regex: /\b(m\.?\s*des\.?|mdes|master\s+of\s+design)\b/i
  },
  "bpt": {
    aliases: ["bpt", "b.p.t", "bachelor of physiotherapy"],
    regex: /\b(b\.?\s*p\.?\s*t\.?|bpt|physiotherapy)\b/i
  },
  "mpt": {
    aliases: ["mpt", "m.p.t", "master of physiotherapy"],
    regex: /\b(m\.?\s*p\.?\s*t\.?|mpt)\b/i
  },
  "bhm": {
    aliases: ["bhm", "b.h.m", "hotel management"],
    regex: /\b(b\.?\s*h\.?\s*m\.?|bhm|hotel\s+management)\b/i
  },
  "gnm": {
    aliases: ["gnm", "general nursing"],
    regex: /\b(gnm|general\s+nursing)\b/i
  },
  "diploma": {
    aliases: ["diploma", "polytechnic"],
    regex: /\b(diploma|polytechnic)\b/i
  }
};

function courseMatches(courseName: string, filterVal: string): boolean {
  if (!courseName || !filterVal) return false;
  const cName = courseName.trim();
  const fKey = filterVal.toLowerCase().replace(/[^a-z0-9]/g, "");

  const pattern = COURSE_PATTERNS[fKey];
  if (pattern) {
    if (pattern.regex.test(cName)) return true;
    return pattern.aliases.some(alias => {
      const aNorm = alias.toLowerCase().replace(/[^a-z0-9]/g, "");
      const cNorm = cName.toLowerCase().replace(/[^a-z0-9]/g, "");
      return cNorm === aNorm;
    });
  }

  const cleanFilter = filterVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const genericRegex = new RegExp(`\\b${cleanFilter}\\b`, 'i');
  return genericRegex.test(cName);
}

export function useCollegeFilters({

  initialColleges,
  initialCategory = "All",
  initialSearch = "",
  initialStudyMode = "",
  initialCourse = "",
  initialStream = "",
  initialSpecialization = "",
  initialCountry = "India",
  initialFee = "",
  initialExam = "",
  initialInstituteType = "",
  initialLevel = "",
  initialState = "",
  initialCity = "",
}: UseCollegeFiltersProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearch);

  const initialStreamNormalized = initialCategory !== "All"
    ? normalizeStreamName(initialCategory)
    : (initialStream ? normalizeStreamName(initialStream) : "");

  const [selectedStreams, setSelectedStreams] = useState<string[]>(
    initialStreamNormalized ? [initialStreamNormalized] : []
  );
  const parseArrayParam = (val?: string) => val ? val.split(',').map(s => s.trim()).filter(Boolean) : [];

  const [selectedStudyModes, setSelectedStudyModes] = useState<string[]>(parseArrayParam(initialStudyMode));
  const [selectedCourses, setSelectedCourses] = useState<string[]>(parseArrayParam(initialCourse));
  const [selectedSpecializations, setSelectedSpecializations] = useState<string[]>(parseArrayParam(initialSpecialization));
  
  const normalizeCountry = (val?: string) => {
    if (val === undefined || val === null) return "India";
    const trimmed = val.trim();
    if (!trimmed || trimmed.toLowerCase() === "all" || trimmed.toLowerCase() === "none") return "";
    const lower = trimmed.toLowerCase();
    if (lower === "in" || lower === "india") return "India";
    if (lower === "us" || lower === "usa") return "USA";
    if (lower === "gb" || lower === "uk") return "UK";
    return trimmed;
  };

  const initialCountryNormalized = normalizeCountry(initialCountry);

  const [selectedCountries, setSelectedCountries] = useState<string[]>(
    initialCountryNormalized ? parseArrayParam(initialCountryNormalized) : ["India"]
  );
  const [selectedStates, setSelectedStates] = useState<string[]>(parseArrayParam(initialState));
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>(parseArrayParam(initialCity));
  const [selectedFees, setSelectedFees] = useState<string[]>(parseArrayParam(initialFee));
  const [selectedExams, setSelectedExams] = useState<string[]>(parseArrayParam(initialExam));
  const [selectedInstituteTypes, setSelectedInstituteTypes] = useState<string[]>(parseArrayParam(initialInstituteType));
  const [selectedAccreditations, setSelectedAccreditations] = useState<string[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<string[]>(parseArrayParam(initialLevel));
  const [sortBy, setSortBy] = useState<SortOption>("ranking");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  useEffect(() => {
    setSearchQuery(initialSearch);
    
    const streamNorm = initialCategory !== "All"
      ? normalizeStreamName(initialCategory)
      : (initialStream ? normalizeStreamName(initialStream) : "");
    setSelectedStreams(streamNorm ? [streamNorm] : (initialStream ? parseArrayParam(initialStream) : []));
    
    setSelectedStudyModes(initialStudyMode ? parseArrayParam(initialStudyMode) : []);
    setSelectedCourses(initialCourse ? parseArrayParam(initialCourse) : []);
    setSelectedSpecializations(initialSpecialization ? parseArrayParam(initialSpecialization) : []);
    
    const countryNorm = normalizeCountry(initialCountry);
    setSelectedCountries(countryNorm ? parseArrayParam(countryNorm) : []);
    
    setSelectedStates(initialState ? parseArrayParam(initialState) : []);
    setSelectedDistricts(initialCity ? parseArrayParam(initialCity) : []);
    setSelectedFees(initialFee ? parseArrayParam(initialFee) : []);
    setSelectedExams(initialExam ? parseArrayParam(initialExam) : []);
    setSelectedInstituteTypes(initialInstituteType ? parseArrayParam(initialInstituteType) : []);
    setSelectedLevels(initialLevel ? parseArrayParam(initialLevel) : []);
  }, [
    initialSearch, initialCategory, initialStream, initialStudyMode,
    initialCourse, initialSpecialization, initialCountry, initialState,
    initialCity, initialFee, initialExam, initialInstituteType, initialLevel
  ]);

  
  // Sync selected filters to URL Search Parameters so state is preserved on refresh
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    
    if (searchQuery) params.set("search", searchQuery); else params.delete("search");
    if (selectedStreams.length > 0) {
      params.set("stream", selectedStreams.join(","));
    } else {
      params.delete("stream");
      params.delete("category");
    }
    if (selectedCourses.length > 0) params.set("course", selectedCourses.join(",")); else params.delete("course");
    if (selectedSpecializations.length > 0) params.set("specialization", selectedSpecializations.join(",")); else params.delete("specialization");
    if (selectedCountries.length > 0) params.set("country", selectedCountries.join(",")); else params.delete("country");
    if (selectedStates.length > 0) params.set("state", selectedStates.join(",")); else params.delete("state");
    if (selectedDistricts.length > 0) params.set("city", selectedDistricts.join(",")); else params.delete("city");
    if (selectedFees.length > 0) params.set("fee", selectedFees.join(",")); else params.delete("fee");
    if (selectedExams.length > 0) params.set("exam", selectedExams.join(",")); else params.delete("exam");
    if (selectedInstituteTypes.length > 0) params.set("instituteType", selectedInstituteTypes.join(",")); else params.delete("instituteType");
    if (selectedStudyModes.length > 0) params.set("studyMode", selectedStudyModes.join(",")); else params.delete("studyMode");
    
    const newSearch = params.toString();
    const newRelativePathQuery = window.location.pathname + (newSearch ? '?' + newSearch : '');
    window.history.replaceState(null, '', newRelativePathQuery);
  }, [
    searchQuery, selectedStreams, selectedCourses, selectedSpecializations,
    selectedCountries, selectedStates, selectedDistricts, selectedFees,
    selectedExams, selectedInstituteTypes, selectedStudyModes
  ]);

  const filteredColleges = useMemo(() => {
    let result = [...initialColleges];

    // 1. Search Query filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(c =>
        c.name.toLowerCase().includes(q) ||
        (c.city || "").toLowerCase().includes(q) ||
        (c.state || "").toLowerCase().includes(q)
      );
    }

    // 2. Stream filter (Strict course & category alignment)
    if (selectedStreams.length > 0) {
      const lowercasedStreams = selectedStreams.map(s => s.toLowerCase().trim()).filter(Boolean);
      if (lowercasedStreams.length > 0) {
        result = result.filter(c => {
          const cat = (c.category || "").toLowerCase();
          const apiCourses = (c as any).apiCourses || [];
          const nameLower = c.name.toLowerCase();

          return lowercasedStreams.some(s => {
            if (s === "engineering") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("engine") || cn.includes("b.tech") || cn.includes("btech") || cn.includes("m.tech") || cn.includes("mtech") || cn.includes("b.e");
                });
              }
              return cat.includes("engine") || nameLower.includes("engineering") || nameLower.includes("technology institute") || nameLower.includes("institute of technology");
            }
            if (s === "pharmacy") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("pharm");
                });
              }
              return cat.includes("pharm") || nameLower.includes("pharmacy") || nameLower.includes("pharmaceutical");
            }
            if (s === "medical") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("mbbs") || cn.includes("bds") || cn.includes("bams") || cn.includes("bhms") || cn.includes("medical") || cn.includes("nursing");
                });
              }
              return cat.includes("medic") || cat.includes("health") || cat.includes("dental") || nameLower.includes("medical") || nameLower.includes("hospital");
            }
            if (s === "management") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("mba") || cn.includes("bba") || cn.includes("pgdm") || cn.includes("management") || cn.includes("business");
                });
              }
              return cat.includes("manag") || cat.includes("busin") || nameLower.includes("management") || nameLower.includes("business");
            }
            if (s === "computer") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("bca") || cn.includes("mca") || cn.includes("computer") || cn.includes("information technology");
                });
              }
              return cat.includes("computer") || cat.includes("it") || nameLower.includes("computer");
            }
            if (s === "law") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("llb") || cn.includes("llm") || cn.includes("law") || cn.includes("legal");
                });
              }
              return cat.includes("law") || nameLower.includes("law") || nameLower.includes("legal");
            }
            if (s === "education") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("b.ed") || cn.includes("bed") || cn.includes("m.ed") || cn.includes("education") || cn.includes("teaching");
                });
              }
              return cat.includes("education") || nameLower.includes("education") || nameLower.includes("teachers");
            }
            if (s === "architecture") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("arch") || cn.includes("b.arch") || cn.includes("m.arch");
                });
              }
              return cat.includes("arch") || nameLower.includes("architecture");
            }
            if (s === "science") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("b.sc") || cn.includes("bsc") || cn.includes("m.sc") || cn.includes("msc") || cn.includes("science");
                });
              }
              return cat.includes("science") || nameLower.includes("science");
            }
            if (s === "commerce") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("b.com") || cn.includes("bcom") || cn.includes("m.com") || cn.includes("mcom") || cn.includes("commerce") || cn.includes("accounting");
                });
              }
              return cat.includes("commerce") || nameLower.includes("commerce");
            }
            if (s === "arts") {
              if (apiCourses.length > 0) {
                return apiCourses.some((course: any) => {
                  const cn = (course.name || "").toLowerCase();
                  return cn.includes("b.a") || cn.includes("ba ") || cn.includes("m.a") || cn.includes("ma ") || cn.includes("arts") || cn.includes("humanities");
                });
              }
              return cat.includes("arts") || nameLower.includes("arts");
            }

            if (apiCourses.length > 0) {
              return apiCourses.some((course: any) => {
                const cn = (course.name || "").toLowerCase();
                const cs = (course.stream || "").toLowerCase();
                return cn.includes(s) || cs.includes(s);
              });
            }
            return cat === s || cat.includes(s) || nameLower.includes(s);
          });
        });
      }
    }

    // 3. Study Mode filter
    if (selectedStudyModes.length > 0) {
      const lowercasedModes = selectedStudyModes.map(sm => sm.toLowerCase().trim()).filter(Boolean);
      if (lowercasedModes.length > 0) {
        result = result.filter(c => {
          return lowercasedModes.some(m => {
            if (m.includes("campus") || m.includes("regular") || m.includes("full") || m.includes("mode")) return true;
            if (m.includes("online") || m.includes("distance")) {
              return c.highlights?.some(h => h.toLowerCase().includes("online") || h.toLowerCase().includes("distance")) || (c.type || "").toLowerCase().includes("online") || false;
            }
            if (m.includes("abroad") || m.includes("overseas") || m.includes("international")) {
              return c.internationalStudents > 0 || (c.country && c.country.toLowerCase() !== "india" && c.country.toLowerCase() !== "in");
            }
            return true;
          });
        });
      }
    }

    // 4. Courses/Degree filter (STRICT verification against offered courses)
    if (selectedCourses.length > 0) {
      const validCourses = selectedCourses.filter(c => c && !c.startsWith("Select"));
      if (validCourses.length > 0) {
        result = result.filter(c => {
          const apiCourses = (c as any).apiCourses || [];
          const displayedCourses = c.displayedCourses || [];
          const highlights = c.highlights || [];

          return validCourses.some(sel => {
            // Check apiCourses offered by the institution
            if (apiCourses.length > 0 && apiCourses.some((course: any) => courseMatches(course.name, sel))) {
              return true;
            }
            if (displayedCourses.length > 0 && displayedCourses.some(dc => courseMatches(dc, sel))) {
              return true;
            }
            if (highlights.length > 0 && highlights.some(h => courseMatches(h, sel))) {
              return true;
            }
            // If college has no registered course items, check explicit name/description mentions
            if (apiCourses.length === 0 && displayedCourses.length === 0) {
              if (courseMatches(c.name, sel) || courseMatches(c.description || "", sel)) {
                return true;
              }
            }
            return false;
          });
        });
      }
    }

    // 5. Specialization filter (Checks courses, stream, specializations and highlights)
    if (selectedSpecializations.length > 0) {
      const validSpecs = selectedSpecializations.filter(s => s && !s.startsWith("Select"));
      if (validSpecs.length > 0) {
        result = result.filter(c =>
          validSpecs.some(spec => {
            const specLower = spec.toLowerCase().trim();
            const apiCourses = (c as any).apiCourses || [];
            
            const matchCourse = apiCourses.some((course: any) => {
              const cName = (course.name || "").toLowerCase();
              const cSpec = (course.specialization || "").toLowerCase();
              const cStream = (course.stream || "").toLowerCase();
              if (cName.includes(specLower) || cSpec.includes(specLower) || cStream.includes(specLower)) return true;
              
              if (specLower.includes("computer science")) return cName.includes("computer") || cName.includes("cse") || cSpec.includes("computer") || cName.includes(" it");
              if (specLower.includes("mechanical")) return cName.includes("mechanical") || cSpec.includes("mechanical");
              if (specLower.includes("civil")) return cName.includes("civil") || cSpec.includes("civil");
              if (specLower.includes("electrical")) return cName.includes("electrical") || cSpec.includes("electrical");
              if (specLower.includes("electronics")) return cName.includes("electronics") || cName.includes("ece") || cSpec.includes("electronics");
              if (specLower.includes("chemical")) return cName.includes("chemical") || cSpec.includes("chemical");
              if (specLower.includes("information technology")) return cName.includes("information") || cSpec.includes("information");
              if (specLower.includes("finance")) return cName.includes("finance") || cSpec.includes("finance");
              if (specLower.includes("mbbs")) return cName.includes("mbbs") || cSpec.includes("medicine");
              return false;
            });
            if (matchCourse) return true;

            const matchHighlight = c.highlights?.some(h => h.toLowerCase().includes(specLower));
            const matchName = c.name.toLowerCase().includes(specLower);
            const matchDesc = (c.description || "").toLowerCase().includes(specLower);
            return matchHighlight || matchName || matchDesc;
          })
        );
      }
    }

    // 6. Country filter
    if (selectedCountries.length > 0) {
      const normalizedSelected = selectedCountries.map(sc => sc.toLowerCase().trim()).filter(Boolean);
      if (normalizedSelected.length > 0) {
        result = result.filter(c => {
          const cCountry = (c.country || "").toLowerCase().trim();
          return normalizedSelected.includes(cCountry) ||
                 (normalizedSelected.includes("india") && (cCountry === "in" || cCountry === "india")) ||
                 (normalizedSelected.includes("in") && (cCountry === "india" || cCountry === "in")) ||
                 (normalizedSelected.includes("usa") && (cCountry === "us" || cCountry === "usa")) ||
                 (normalizedSelected.includes("uk") && (cCountry === "gb" || cCountry === "uk"));
        });
      }
    }

    // 7. State filter (robust ISO & Full Name mapping)
    if (selectedStates.length > 0) {
      const validStates = selectedStates.filter(s => s && !s.startsWith("Select"));
      if (validStates.length > 0) {
        result = result.filter(c => {
          const cState = (c.state || "").toLowerCase().trim();
          const cCity = (c.city || "").toLowerCase().trim();
          const cLoc = (c.location || "").toLowerCase().trim();
          return validStates.some(s => {
            const sLower = s.toLowerCase().trim();
            if (cState === sLower || cState.includes(sLower) || sLower.includes(cState)) return true;
            if (cCity === sLower || cCity.includes(sLower) || cLoc.includes(sLower)) return true;
            const matchedState = State.getStatesOfCountry("IN").find(st => st.isoCode.toLowerCase() === sLower || st.name.toLowerCase() === sLower);
            if (matchedState) {
              return cState === matchedState.name.toLowerCase() || cState === matchedState.isoCode.toLowerCase() || cState.includes(matchedState.name.toLowerCase());
            }
            return false;
          });
        });
      }
    }

    // 8. District / City filter
    if (selectedDistricts.length > 0) {
      const validDistricts = selectedDistricts.filter(d => d && !d.startsWith("Select"));
      if (validDistricts.length > 0) {
        result = result.filter(c => {
          const cCity = (c.city || "").toLowerCase().trim();
          const cLoc = (c.location || "").toLowerCase().trim();
          return validDistricts.some(d => {
            const dLower = d.toLowerCase().trim();
            return cCity === dLower || cCity.includes(dLower) || dLower.includes(cCity) || cLoc.includes(dLower);
          });
        });
      }
    }

    // 9. Level filter (UG/PG)
    if (selectedLevels.length > 0) {
      const validLevels = selectedLevels.filter(l => l && !l.startsWith("Select"));
      if (validLevels.length > 0) {
        result = result.filter(c =>
          validLevels.some(level => {
            const lLower = level.toLowerCase().trim();
            const highlightMatch = c.highlights?.some(h => h.toLowerCase().includes(lLower));
            if (highlightMatch) return true;

            const collegeCourses = (c as any).apiCourses || [];
            if (collegeCourses.length > 0) {
              return collegeCourses.some((course: any) => {
                const name = (course.name || "").toLowerCase();
                if (lLower === "pg" || lLower.includes("post")) {
                  return name.includes("mba") || name.includes("mtech") || name.includes("m.tech") || name.includes("msc") || name.includes("mca") || name.includes("pgdm") || name.includes("master");
                } else if (lLower === "ug" || lLower.includes("under")) {
                  return name.includes("btech") || name.includes("bsc") || name.includes("bca") || name.includes("bba") || name.includes("bcom") || name.includes("bachelor");
                }
                return false;
              });
            }
            return true;
          })
        );
      }
    }

    // 10. Fee preset filter
    if (selectedFees.length > 0) {
      const validFees = selectedFees.filter(f => f && !f.startsWith("Select"));
      if (validFees.length > 0) {
        result = result.filter(c => {
          const feeStr = (c.tuitionFee?.domestic || "").replace(/[^0-9]/g, '');
          const feeVal = feeStr ? parseInt(feeStr) / 100000 : 0;
          if (!feeVal) return true;

          return validFees.some(range => {
            const r = range.toLowerCase().replace(/\s+/g, "");
            if (r.includes("under1") || r.includes("0-1") || r.includes("under") || r.includes("below1")) return feeVal <= 1;
            if (r.includes("1l-3l") || r.includes("1-3") || r.includes("1lakh-3") || r.includes("1l-5l") || r.includes("1-5")) return feeVal >= 1 && feeVal <= 3;
            if (r.includes("3l-5l") || r.includes("3-5") || r.includes("3lakh-5")) return feeVal >= 3 && feeVal <= 5;
            if (r.includes("5l-10l") || r.includes("5-10")) return feeVal >= 5 && feeVal <= 10;
            if (r.includes("above10") || r.includes("above5") || r.includes("10+") || r.includes("above") || r.includes("5-50")) return feeVal >= 5;
            return true;
          });
        });
      }
    }

    // 11. Exam Accepted filter
    if (selectedExams.length > 0) {
      const validExams = selectedExams.filter(e => e && !e.startsWith("Select"));
      if (validExams.length > 0) {
        result = result.filter(c => {
          const apiCourses = (c as any).apiCourses || [];
          const courseExams = apiCourses.flatMap((cr: any) => Array.isArray(cr.entranceExams) ? cr.entranceExams : []);
          const allExams = [...(c.exams || []), ...courseExams].map(e => (e || "").toLowerCase().trim());
          if (allExams.length === 0) return false;

          return validExams.some(selectedExam => {
            const selLower = selectedExam.toLowerCase().trim();
            const selNorm = selLower.replace(/[^a-z0-9]/g, "");
            return allExams.some(exam => {
              const examNorm = exam.replace(/[^a-z0-9]/g, "");
              return exam === selLower || exam.includes(selLower) || selLower.includes(exam) || examNorm === selNorm || examNorm.includes(selNorm);
            });
          });
        });
      }
    }

    // 12. Institute Type filter
    if (selectedInstituteTypes.length > 0) {
      const validTypes = selectedInstituteTypes.filter(t => t && !t.startsWith("Select"));
      if (validTypes.length > 0) {
        result = result.filter(c =>
          validTypes.some(type => {
            const tLower = type.toLowerCase().trim();
            const cType = (c.type || "").toLowerCase();
            if (tLower === "government" || tLower === "public") return cType === "public" || cType.includes("gov") || cType.includes("public");
            if (tLower === "private") return cType === "private" || cType.includes("pvt");
            if (tLower === "deemed") return cType.includes("deemed");
            return cType.includes(tLower) || tLower.includes(cType);
          })
        );
      }
    }

    // 13. Accreditation filter
    if (selectedAccreditations.length > 0) {
      const validAccs = selectedAccreditations.filter(a => a && !a.startsWith("Select"));
      if (validAccs.length > 0) {
        result = result.filter(c => {
          const facilities = Array.isArray(c.facilities) ? c.facilities : [];
          const highlights = Array.isArray(c.highlights) ? c.highlights : [];
          const desc = (c.description || "").toLowerCase();
          const name = c.name.toLowerCase();
          const allText = [...facilities, ...highlights, desc, name].join(" ").toLowerCase();

          return validAccs.some(acc => {
            const accLower = acc.toLowerCase().trim();
            return allText.includes(accLower);
          });
        });
      }
    }

    // 14. Apply Sorting
    if (sortBy === "ranking") {
      result.sort((a, b) => (a.ranking || 9999) - (b.ranking || 9999));
    } else if (sortBy === "rating") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "fees-low") {
      result.sort((a, b) => {
        const feeA = parseInt((a.tuitionFee?.domestic || "0").replace(/[^0-9]/g, '')) || 0;
        const feeB = parseInt((b.tuitionFee?.domestic || "0").replace(/[^0-9]/g, '')) || 0;
        return feeA - feeB;
      });
    } else if (sortBy === "fees-high") {
      result.sort((a, b) => {
        const feeA = parseInt((a.tuitionFee?.domestic || "0").replace(/[^0-9]/g, '')) || 0;
        const feeB = parseInt((b.tuitionFee?.domestic || "0").replace(/[^0-9]/g, '')) || 0;
        return feeB - feeA;
      });
    }

    return result;
  }, [
    initialColleges,
    searchQuery,
    selectedStreams,
    selectedStudyModes,
    selectedCourses,
    selectedSpecializations,
    selectedCountries,
    selectedStates,
    selectedDistricts,
    selectedLevels,
    selectedFees,
    selectedExams,
    selectedInstituteTypes,
    selectedAccreditations,
    sortBy,
  ]);

  const toggleFilter = <T,>(list: T[], setList: (val: T[]) => void, value: T) => {
    if (list.includes(value as never)) {
      setList(list.filter(item => item !== value) as never[]);
    } else {
      setList([...list, value] as never[]);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedStreams([]);
    setSelectedStudyModes([]);
    setSelectedCourses([]);
    setSelectedSpecializations([]);
    setSelectedCountries(["India"]);
    setSelectedStates([]);
    setSelectedDistricts([]);
    setSelectedFees([]);
    setSelectedExams([]);
    setSelectedInstituteTypes([]);
    setSelectedAccreditations([]);
    setSelectedLevels([]);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, '', window.location.pathname + '?country=India');
    }
  };

  const isDefaultCountry = selectedCountries.length === 1 && selectedCountries[0] === "India";

  const activeFiltersCount =
    selectedStreams.length +
    selectedStudyModes.length +
    selectedCourses.length +
    selectedSpecializations.length +
    (isDefaultCountry ? 0 : selectedCountries.length) +
    selectedStates.length +
    selectedDistricts.length +
    selectedFees.length +
    selectedExams.length +
    selectedInstituteTypes.length +
    selectedAccreditations.length +
    selectedLevels.length;

  return {
    filters: {
      searchQuery,
      selectedStreams,
      selectedStudyModes,
      selectedCourses,
      selectedSpecializations,
      selectedCountries,
      selectedStates,
      selectedDistricts,
      selectedFees,
      selectedExams,
      selectedInstituteTypes,
      selectedAccreditations,
      selectedLevels,
      sortBy,
      viewMode,
    },
    setFilters: {
      setSearchQuery,
      setSelectedStreams: (stream: string) => toggleFilter(selectedStreams, setSelectedStreams, stream),
      setSelectedStudyModes: (mode: string) => toggleFilter(selectedStudyModes, setSelectedStudyModes, mode),
      setSelectedCourses: (course: string) => toggleFilter(selectedCourses, setSelectedCourses, course),
      setSelectedSpecializations: (spec: string) => toggleFilter(selectedSpecializations, setSelectedSpecializations, spec),
      setSelectedCountries: (country: string) => toggleFilter(selectedCountries, setSelectedCountries, country),
      setSelectedStates: (state: string) => toggleFilter(selectedStates, setSelectedStates, state),
      setSelectedDistricts: (district: string) => toggleFilter(selectedDistricts, setSelectedDistricts, district),
      setSelectedFees: (fees: string[]) => setSelectedFees(fees),
      setSelectedExams: (exam: string) => toggleFilter(selectedExams, setSelectedExams, exam),
      setSelectedInstituteTypes: (type: string) => toggleFilter(selectedInstituteTypes, setSelectedInstituteTypes, type),
      setSelectedAccreditations: (acc: string) => toggleFilter(selectedAccreditations, setSelectedAccreditations, acc),
      setSelectedLevels: (level: string) => toggleFilter(selectedLevels, setSelectedLevels, level),
      setSortBy,
      setViewMode,
    },
    filteredColleges,
    activeFiltersCount,
    clearFilters,
  };
}
