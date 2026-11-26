"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { College } from "@/types";
import { collegeService } from "@/services/college.service";
import { getCollegeBannerImage } from "@/utils/collegeImage";

/** A single course entry as returned by the college API */
export interface ApiCourse {
  _id?: string;
  name: string;
  duration?: string;
  fees?: number;
  eligibility?: string;
  mode?: string;
  studyMode?: string;
  specializations?: string[];
  highlights?: string[];
}

export interface MappedCollege extends College {
  _id?: string;
  /** Raw API course objects — present when data comes from backend */
  apiCourses?: ApiCourse[];
}

/**
 * Converts a backend _id (MongoDB ObjectId string, e.g. "6656a1b2c3d4e5f6a7b8c9d0")
 * into a stable positive integer that fits in a JS number.
 * Takes the last 8 hex chars → parseInt as base-16 → always same value for same _id.
 */
function stableIdFromObjectId(objectId: string): number {
  if (!objectId) return 0;
  const hex = objectId.replace(/[^0-9a-fA-F]/g, "").slice(-8);
  return hex ? parseInt(hex, 16) : 0;
}

/**
 * Maps a backend college type string to the frontend union "Public" | "Private".
 */
function mapCollegeType(backendType?: string): "Public" | "Private" {
  if (!backendType) return "Private";
  const t = backendType.toLowerCase();
  if (t === "public" || t === "government") return "Public";
  return "Private";
}

/**
 * Dynamically derives a college's default category from its courses list if not set in DB.
 */
function deriveCollegeCategory(coll: any): string {
  if (coll.category && typeof coll.category === "string" && coll.category.trim() !== "") return coll.category;

  const name = (coll.name || "").toLowerCase();
  if (name.includes("pharmacy") || name.includes("pharma")) return "Pharmacy";
  if (name.includes("medical") || name.includes("hospital") || name.includes("dental") || name.includes("nursing") || name.includes("ayurvedic")) return "Medical";
  if (name.includes("engineering") || name.includes("polytechnic") || name.includes("technology institute")) return "Engineering";
  if (name.includes("management") || name.includes("business") || name.includes("hotel management")) return "Management";
  if (name.includes("law") || name.includes("legal")) return "Law";

  const courseList = Array.isArray(coll.courses) ? coll.courses : [];
  if (courseList.length > 0) {
    for (const course of courseList) {
      const cName = (course.name || "").toLowerCase();
      if (cName.includes("pharma") || cName.includes("pharmacy")) return "Pharmacy";
      if (cName.includes("engineer") || cName.includes("b.tech") || cName.includes("btech") || cName.includes("m.tech") || cName.includes("mtech") || cName.includes("b.e")) return "Engineering";
      if (cName.includes("mba") || cName.includes("management") || cName.includes("bba") || cName.includes("pgdm")) return "Management";
      if (cName.includes("mbbs") || cName.includes("medical") || cName.includes("bds") || cName.includes("nursing") || cName.includes("bams")) return "Medical";
      if (cName.includes("b.sc") || cName.includes("bsc") || cName.includes("m.sc") || cName.includes("msc")) return "Science";
      if (cName.includes("b.com") || cName.includes("bcom") || cName.includes("m.com") || cName.includes("mcom")) return "Commerce";
      if (cName.includes("bca") || cName.includes("mca") || cName.includes("computer")) return "Computer";
      if (cName.includes("law") || cName.includes("llb") || cName.includes("llm")) return "Law";
    }
  }

  return "Colleges";
}

export function useColleges() {
  const { data: collegesRes, isLoading, error } = useQuery({
    queryKey: ["public-colleges-list"],
    queryFn: () => collegeService.getColleges({ limit: 1000 }),
  });

  const mappedColleges = useMemo(() => {
    return collegesRes?.data?.data
      ?.map((coll: any) => {
      const stableId = stableIdFromObjectId(coll._id ?? "");

      // API courses array — preserve full objects for detail pages
      const apiCourses: ApiCourse[] = Array.isArray(coll.courses)
        ? coll.courses.map((c: any) => ({
          _id: c._id,
          name: c.name,
          duration: c.duration,
          fees: c.fees,
          eligibility: c.eligibility,
          mode: c.mode,
          studyMode: c.studyMode,
          specializations: c.specializations ?? [],
          highlights: c.highlights ?? [],
        }))
        : [];

      return {
        id: stableId,
        _id: coll._id,
        slug: coll.slug || (coll.name?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + (coll.establishedYear ? `-${coll.establishedYear}` : "")) || "",
        name: coll.name,
        description: coll.description || "",
        shortDescription: coll.shortDescription || coll.description?.slice(0, 100) || "",
        image: getCollegeBannerImage(coll),
        bannerImage: getCollegeBannerImage(coll),
        logo: coll.logo || "",
        location: coll.location?.street || "",
        city: coll.location?.city || "",
        state: coll.location?.state || "",
        country: coll.location?.country || "India",
        type: mapCollegeType(coll.type),
        category: deriveCollegeCategory(coll),
        founded: coll.establishedYear || 2000,
        students: coll.totalStudents || 1000,
        internationalStudents: 0,
        // courses field = count (for display); full objects in apiCourses
        courses: apiCourses.length,
        apiCourses,
        rating: coll.overallRating || 4.0,
        ranking: coll.nirfRanking || coll.ranking || 100,
        reviews: 0,
        highlights: coll.facilities ?? [],
        facilities: coll.facilities ?? [],
        admissionRequirements: [],
        applicationDeadline: "",
        exams: coll.entranceExamsAccepted ?? [],
        website: coll.website || "",
        email: coll.email || "",
        phone: coll.phone || "",
        genderAccepted: coll.genderAccepted || "Co-ed",
        totalFaculty: coll.totalFaculty,
        campusSize: coll.campusSize || "",
        affiliatedUniversity: coll.affiliatedUniversity || "",
        accreditation: Array.isArray(coll.accreditation) ? coll.accreditation : (coll.accreditation ? [coll.accreditation] : []),
        tuitionFee: {
          domestic:
            apiCourses[0]?.fees
              ? `₹${apiCourses[0].fees.toLocaleString()}/year`
              : "₹1,00,000/year",
          international: "₹2,00,000/year",
        },
      } as MappedCollege;
    })
    .filter(Boolean) ?? [];
  }, [collegesRes?.data?.data]);

  return {
    colleges: mappedColleges as MappedCollege[],
    apiColleges: mappedColleges as MappedCollege[],
    isLoading,
    error,
  };
}

export function useCollegeBySlug(slug: string) {
  const { colleges } = useColleges();
  return colleges.find((c) => c.slug === slug);
}

export function useCollegeById(id: number) {
  const { colleges } = useColleges();
  return colleges.find((c) => c.id === id);
}
