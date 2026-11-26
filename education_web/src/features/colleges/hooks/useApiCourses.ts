"use client";

import { useMemo } from "react";
import { useColleges, MappedCollege } from "./useColleges";
import { getCollegeBannerImage } from "@/utils/collegeImage";
import { getCourseSpecificImage } from "@/utils/courseImage";

/**
 * A unified course shape — maps API college course fields.
 * Used by /courses and /top-courses pages.
 */
export interface UnifiedCourse {
    /** Unique key — API: "collegeSlug-courseIndex" */
    id: string;
    slug: string;
    title: string;
    description: string;
    shortDescription: string;
    image: string;
    category: string;
    price: number;
    level: "Beginner" | "Intermediate" | "Expert";
    duration: string;
    lessons: number;
    students: number;
    rating: number;
    reviews: number;
    instructor: { name: string; image: string };
    features: string[];
    whatYouLearn: string[];
    language: string;
    certificate: string;
    /** Source flag */
    source: "api";
    /** The college this course belongs to */
    collegeName?: string;
    collegeSlug?: string;
    /** Original fees from API (numeric) */
    fees?: number;
    eligibility?: string;
    mode?: string;
}

/** Maps API course mode to a readable level */
function modeToLevel(mode?: string): "Beginner" | "Intermediate" | "Expert" {
    if (!mode) return "Beginner";
    const m = mode.toLowerCase();
    if (m.includes("part")) return "Intermediate";
    if (m.includes("distance") || m.includes("online")) return "Intermediate";
    return "Beginner";
}

/** Derives a slug from college slug + course name */
function makeCourseSlug(collegeSlug: string, courseName: string, index: number): string {
    const namePart = courseName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    return `${collegeSlug}-${namePart}-${index}`;
}

/** Derives category from course name */
function deriveCategory(name: string): string {
    const n = name.toLowerCase();
    if (n.includes("engineer") || n.includes("technology") || n.includes("b.tech") || n.includes("btech")) return "Engineering";
    if (n.includes("mba") || n.includes("management") || n.includes("business")) return "Management";
    if (n.includes("science") || n.includes("b.sc") || n.includes("bsc")) return "Science";
    if (n.includes("medicine") || n.includes("medical") || n.includes("mbbs")) return "Medical";
    if (n.includes("commerce") || n.includes("b.com") || n.includes("bcom")) return "Commerce";
    if (n.includes("computer") || n.includes("it ") || n.includes("information")) return "Computer";
    if (n.includes("ca ") || n.includes("cs ") || n.includes("cma ") || n.includes("chartered accountant") || n.includes("company secretary")) return "CA-CS";
    if (n.includes("design")) return "Design";
    if (n.includes("law") || n.includes("llb")) return "Law";
    return "Education";
}

/** Maps backend colleges to UnifiedCourse array */
export function mapCollegesToCourses(collegesList: MappedCollege[]): UnifiedCourse[] {
    const result: UnifiedCourse[] = [];
    if (!collegesList || collegesList.length === 0) return [];

    collegesList.forEach((college) => {
        const apiCourses = (college as any).apiCourses;
        if (!Array.isArray(apiCourses) || apiCourses.length === 0) return;

        apiCourses.forEach((course: any, idx: number) => {
            if (!course.name) return;

            const slug = makeCourseSlug(college.slug, course.name, idx);
            const category = deriveCategory(course.name);

            result.push({
                id: `${college._id || college.id}-${idx}`,
                slug,
                title: course.name,
                description:
                    course.eligibility
                        ? `${course.name} at ${college.name}. Eligibility: ${course.eligibility}.`
                        : `${course.name} offered at ${college.name}.`,
                shortDescription: `${course.name} — ${course.duration || "Full-time"} program at ${college.name}`,
                image:
                    (course.image && typeof course.image === "string" && !course.image.includes("placeholder") && !course.image.includes("/logos/"))
                        ? course.image
                        : getCourseSpecificImage(
                            { title: course.name, category, id: `${college._id || college.id}-${idx}` },
                            (college.bannerImage && typeof college.bannerImage === "string" && !college.bannerImage.includes("/logos/"))
                                ? college.bannerImage
                                : getCollegeBannerImage(college)
                        ),
                category,
                price: course.fees ?? 0,
                level: modeToLevel(course.mode),
                duration: course.duration || "N/A",
                lessons: 10, // Default for curriculum listing
                students: college.students ?? 1000,
                rating: college.rating ?? 4.0,
                reviews: college.reviews ?? 12,
                instructor: {
                    name: college.name,
                    image: college.logo || "/placeholder.jpg",
                },
                features: course.highlights?.length ? course.highlights : ["Certificate", "Regular Classes", "Mentor Support", "Lifetime Access"],
                whatYouLearn: course.specializations?.length
                    ? course.specializations
                    : [`Complete ${course.name} program`, "Practical project work", "Core industry concepts"],
                language: "Hindi/English",
                certificate: `${course.name} Degree`,
                source: "api",
                collegeName: college.name,
                collegeSlug: college.slug,
                fees: course.fees,
                eligibility: course.eligibility,
                mode: course.mode,
            });
        });
    });

    return result;
}

export function useApiCourses() {
    const { colleges, isLoading, error } = useColleges();

    const coursesList = useMemo(() => {
        return mapCollegesToCourses(colleges);
    }, [colleges]);

    // Unique categories from all courses
    const categories = useMemo(() => {
        const cats = new Set(coursesList.map((c) => c.category));
        return ["All", ...Array.from(cats).sort()];
    }, [coursesList]);

    return {
        courses: coursesList,
        apiCourses: coursesList,
        categories,
        isLoading,
        error,
        totalFromApi: coursesList.length,
        totalFromStatic: 0,
    };
}


export function findCourseBySlug(courses: UnifiedCourse[], targetSlug: string): UnifiedCourse | undefined {
  if (!targetSlug || !Array.isArray(courses)) return undefined;
  const cleanTarget = targetSlug.toLowerCase().trim();

  // 1. Exact match
  let found = courses.find((c) => c.slug.toLowerCase() === cleanTarget);
  if (found) return found;

  // 2. Year-stripped match
  const targetWithoutYear = cleanTarget.replace(/-\d{4}-/, "-");
  found = courses.find((c) => {
    const cClean = c.slug.toLowerCase();
    const cWithoutYear = cClean.replace(/-\d{4}-/, "-");
    return cClean === targetWithoutYear || cWithoutYear === targetWithoutYear || cWithoutYear === cleanTarget;
  });
  if (found) return found;

  // 3. Index & prefix match
  const matchParts = cleanTarget.match(/^(.*)-(\d+)$/);
  if (matchParts) {
    const prefix = matchParts[1].replace(/-\d{4}-/, "-");
    const index = parseInt(matchParts[2], 10);
    found = courses.find((c) => {
      const cParts = c.slug.toLowerCase().match(/^(.*)-(\d+)$/);
      if (!cParts) return false;
      const cPrefix = cParts[1].replace(/-\d{4}-/, "-");
      const cIndex = parseInt(cParts[2], 10);
      return (cPrefix === prefix || cPrefix.includes(prefix) || prefix.includes(cPrefix)) && cIndex === index;
    });
    if (found) return found;
  }

  // 4. Broad contains match
  found = courses.find((c) => {
    const cClean = c.slug.toLowerCase();
    return cClean.includes(targetWithoutYear) || targetWithoutYear.includes(cClean);
  });

  return found;
}

export function useCourseBySlug(slug: string, limit: number = 3) {
    const { courses, isLoading, error } = useApiCourses();

    const course = useMemo(() => {
        return findCourseBySlug(courses, slug);
    }, [courses, slug]);

    const relatedCourses = useMemo(() => {
        if (!course) return [];
        return courses
            .filter((c) => c.slug !== course.slug && c.category === course.category)
            .slice(0, limit);
    }, [courses, course, limit]);

    return {
        course,
        relatedCourses,
        isLoading,
        error,
    };
}