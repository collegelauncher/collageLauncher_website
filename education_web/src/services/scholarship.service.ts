import apiClient from "./apiClient";
import { 
  Scholarship, 
  SCHOLARSHIPS_DATA, 
  getUniqueScholarshipCountries, 
  ALL_INDIAN_STATES 
} from "@/data/scholarships";

export interface ScholarshipFiltersResponse {
  countries: string[];
  states: string[];
  studyLevels: { label: string; value: string }[];
  scholarshipTypes: string[];
  fundingTypes: string[];
  focusTypes: string[];
  totalActive: number;
}

export interface ScholarshipQueryParams {
  search?: string;
  country?: string;
  state?: string;
  studyLevel?: string;
  type?: string;
  fundingType?: string;
  focusType?: string;
  marks?: number;
  income?: number;
  category?: string;
  gender?: string;
  showMatchedOnly?: boolean;
}

export const scholarshipService = {
  /**
   * Fetch scholarships with dynamic filters & full query matching
   */
  getScholarships: async (params?: ScholarshipQueryParams): Promise<Scholarship[]> => {
    try {
      const response = await apiClient.get("/public/scholarships", { params });
      if (response.data && response.data.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
    } catch {
      // Graceful fallback to client-side dynamic evaluation engine
    }

    // Dynamic filtering engine
    let results = [...SCHOLARSHIPS_DATA];

    if (!params) return results;

    const {
      search,
      country,
      state,
      studyLevel,
      type,
      fundingType,
      focusType,
      marks = 75,
      income = 5.0,
      category = "general",
      gender = "all",
      showMatchedOnly = false
    } = params;

    // 1. Multi-term intelligent full-text search across all metadata
    if (search && search.trim()) {
      const terms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
      results = results.filter(s => {
        const searchableText = [
          s.name,
          s.provider,
          s.country,
          s.state,
          s.description,
          s.amount,
          s.eligibilityDesc,
          s.type,
          s.fundingType,
          s.focusType,
          s.gender,
          s.selectionProcess,
          ...(s.categories || []),
          ...(s.studyLevel || []).map(lvl => 
            lvl === "ug" ? "ug undergraduate bachelor btech bsc mbbs bba ba bcom" :
            lvl === "pg" ? "pg postgraduate master ms mba mtech ma mcom" :
            "phd doctorate research doctoral post-doctoral"
          ),
          ...(s.requiredDocuments || []),
          ...(s.faqs || []).map(f => `${f.q} ${f.a}`)
        ].join(" ").toLowerCase();

        return terms.every(term => searchableText.includes(term));
      });
    }

    // 2. Preferred Country
    if (country && country !== "all") {
      const targetCountry = country.toLowerCase().trim();
      const euCountries = [
        "austria", "belgium", "bulgaria", "croatia", "cyprus", "czech republic",
        "denmark", "estonia", "finland", "france", "germany", "greece", "hungary",
        "ireland", "italy", "latvia", "lithuania", "luxembourg", "malta", "netherlands",
        "poland", "portugal", "romania", "slovakia", "slovenia", "spain", "sweden"
      ];
      if (targetCountry === "international") {
        results = results.filter(s => s.country.toLowerCase() !== "india");
      } else {
        results = results.filter(s => 
          s.country.toLowerCase() === targetCountry ||
          (s.country.toLowerCase() === "european union" && (euCountries.includes(targetCountry) || targetCountry === "european union"))
        );
      }
    }

    // 3. Study Level
    if (studyLevel && studyLevel !== "all") {
      results = results.filter(s => s.studyLevel.includes(studyLevel as "ug" | "pg" | "phd"));
    }

    // 4. Scholarship Type
    if (type && type !== "all") {
      results = results.filter(s => s.type.toLowerCase() === type.toLowerCase());
    }

    // 5. Funding Level
    if (fundingType && fundingType !== "all") {
      results = results.filter(s => s.fundingType.toLowerCase() === fundingType.toLowerCase());
    }

    // 6. Focus Type
    if (focusType && focusType !== "all") {
      results = results.filter(s => s.focusType.toLowerCase() === focusType.toLowerCase());
    }

    // 7. State filter
    if (state && state !== "all") {
      const stLower = state.toLowerCase().trim();
      results = results.filter(s => s.state === "All" || s.state.toLowerCase() === stLower);
    }

    // 8. Interactive Matcher
    if (showMatchedOnly) {
      results = results.filter(s => {
        // Marks % check
        if (marks < s.minMarks) return false;

        // Family Income check
        if (income > s.maxIncome) return false;

        // Category check
        if (s.categories && s.categories.length > 0 && !s.categories.includes("all")) {
          if (category !== "general" && !s.categories.includes(category as "general" | "obc" | "sc/st" | "female" | "minority" | "all")) {
            if (s.id === "pragati_girls" && category !== "female") return false;
            if (s.id === "post_matric_nsp" && !["sc/st", "obc", "minority"].includes(category)) return false;
          }
        }

        // Gender check
        if (s.gender === "Female" && gender !== "Female") return false;

        return true;
      });
    }

    return results;
  },

  /**
   * Fetch dynamic filter metadata (countries with active scholarships, states, categories, types)
   */
  getScholarshipFilters: async (): Promise<ScholarshipFiltersResponse> => {
    try {
      const response = await apiClient.get("/public/scholarships/filters");
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      }
    } catch {
      // Graceful fallback to verified database metadata
    }

    return {
      countries: getUniqueScholarshipCountries(),
      states: ALL_INDIAN_STATES,
      studyLevels: [
        { label: "All Levels", value: "all" },
        { label: "Undergraduate (UG)", value: "ug" },
        { label: "Postgraduate (PG)", value: "pg" },
        { label: "Doctorate (PhD)", value: "phd" }
      ],
      scholarshipTypes: ["Government", "Private", "International"],
      fundingTypes: ["Fully Funded", "Partially Funded"],
      focusTypes: ["Merit Based", "Need Based"],
      totalActive: SCHOLARSHIPS_DATA.length
    };
  },

  /**
   * Fetch single scholarship details
   */
  getScholarshipById: async (id: string): Promise<Scholarship | null> => {
    try {
      const response = await apiClient.get(`/public/scholarships/${id}`);
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      }
    } catch {
      // Fallback to local lookup
    }
    return SCHOLARSHIPS_DATA.find(s => s.id === id) || null;
  }
};
