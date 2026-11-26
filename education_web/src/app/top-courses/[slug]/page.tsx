import { collegeService } from "@/services/college.service";
import CourseDetailClient from "@/features/courses/components/CourseDetailPage";
import { notFound } from "next/navigation";

function findCourseBySlug(courses: any[], slug: string) {
  if (!slug || !courses.length) return null;
  const target = slug.toLowerCase().trim();

  let found = courses.find((c) => c.slug.toLowerCase() === target);
  if (found) return found;

  const targetWithoutYear = target.replace(/-\d{4}-/, "-");
  found = courses.find((c) => {
    const cClean = c.slug.toLowerCase().replace(/-\d{4}-/, "-");
    return cClean === targetWithoutYear;
  });
  if (found) return found;

  const cleanTarget = target.replace(/-index-\d+$/, "");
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

  found = courses.find((c) => {
    const cClean = c.slug.toLowerCase();
    return cClean.includes(targetWithoutYear) || targetWithoutYear.includes(cClean);
  });

  return found || null;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

// ─── Server-side helpers to map colleges and courses to match client-side exactly ───

function mapCollegeSlug(coll: any): string {
  return (
    coll.slug ||
    (coll.name
      ?.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") +
      (coll.establishedYear ? `-${coll.establishedYear}` : "")) ||
    coll._id ||
    ""
  );
}

function modeToLevel(mode?: string): "Beginner" | "Intermediate" | "Expert" {
  if (!mode) return "Beginner";
  const m = mode.toLowerCase();
  if (m.includes("part")) return "Intermediate";
  if (m.includes("distance") || m.includes("online")) return "Intermediate";
  return "Beginner";
}

function makeCourseSlug(collegeSlug: string, courseName: string, index: number): string {
  const namePart = courseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${collegeSlug}-${namePart}-${index}`;
}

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

function serverMapCollegesToCourses(collegesList: any[]): any[] {
  const result: any[] = [];
  if (!collegesList || collegesList.length === 0) return [];

  collegesList.forEach((college) => {
    const apiCourses = college.apiCourses;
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
          college.image && !college.image.includes("placeholder")
            ? college.image
            : `https://placehold.co/800x500/1a2340/ffffff?text=${encodeURIComponent(course.name)}`,
        category,
        price: course.fees ?? 0,
        level: modeToLevel(course.mode),
        duration: course.duration || "N/A",
        lessons: 10,
        students: college.students ?? 1000,
        rating: college.rating ?? 4.0,
        reviews: college.reviews ?? 12,
        instructor: {
          name: college.name,
          image:
            college.image && !college.image.includes("placeholder")
              ? college.image
              : `https://placehold.co/100x100/1a2340/ffffff?text=${encodeURIComponent(college.name.charAt(0))}`,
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

// ─── Core server functions ───

async function getCourseData(slug: string) {
  try {
    const res = await collegeService.getColleges({ limit: 1000 });
    const collegesList = res?.data?.data || [];
    console.log(`[getCourseData] Fetching slug: "${slug}"`);
    console.log(`[getCourseData] Total colleges fetched: ${collegesList.length}`);

    // Map colleges ensuring slug derivation matches client side exactly
    const courses = serverMapCollegesToCourses(
      collegesList.map((coll: any) => {
        const derivedSlug = mapCollegeSlug(coll);
        return {
          ...coll,
          slug: derivedSlug,
          apiCourses: coll.courses || [],
          // populate fields required by course mapper
          image: (coll.bannerImage && typeof coll.bannerImage === "string" && coll.bannerImage.trim() !== "") ? coll.bannerImage : (coll.logo && typeof coll.logo === "string" && coll.logo.trim() !== "") ? coll.logo : "/placeholder.jpg",
        bannerImage: coll.bannerImage || "",
        logo: coll.logo || "",
          students: coll.totalStudents || 1000,
          rating: coll.overallRating || 4.0,
          reviews: coll.totalReviews || 0
        };
      })
    );

    console.log(`[getCourseData] Total mapped courses: ${courses.length}`);
    const foundCourse = findCourseBySlug(courses, slug);
    if (!foundCourse) {
      console.log(`[getCourseData] Course NOT found for slug: "${slug}". Available slugs were:`, courses.slice(0, 10).map(c => c.slug));
      return null;
    }

    console.log(`[getCourseData] Course found successfully: "${foundCourse.title}"`);
    const relatedCourses = courses
      .filter((c) => c.slug !== slug && c.category === foundCourse.category)
      .slice(0, 3);

    const offeringColleges = courses
      .filter((c) => c.title.toLowerCase().trim() === foundCourse.title.toLowerCase().trim())
      .map((c) => ({
        collegeName: c.collegeName,
        collegeSlug: c.collegeSlug,
        rating: c.rating,
        price: c.price,
        duration: c.duration,
      }));

    return { course: foundCourse, relatedCourses, offeringColleges };
  } catch (error) {
    console.error("Error fetching course data on server:", error);
    return null;
  }
}

export async function generateStaticParams() {
  try {
    const res = await collegeService.getColleges({ limit: 1000 });
    const collegesList = res?.data?.data || [];

    // Map colleges ensuring slug derivation matches client side exactly
    const courses = serverMapCollegesToCourses(
      collegesList.map((coll: any) => ({
        ...coll,
        slug: mapCollegeSlug(coll),
        apiCourses: coll.courses || [],
        image: (coll.bannerImage && typeof coll.bannerImage === "string" && coll.bannerImage.trim() !== "") ? coll.bannerImage : (coll.logo && typeof coll.logo === "string" && coll.logo.trim() !== "") ? coll.logo : "/placeholder.jpg",
        bannerImage: coll.bannerImage || "",
        logo: coll.logo || "",
        students: coll.totalStudents || 1000,
        rating: coll.overallRating || 4.0,
        reviews: coll.totalReviews || 0
      }))
    );

    return courses
      .filter((course: any) => course && typeof course.slug === "string" && course.slug.trim() !== "")
      .map((course) => ({ slug: course.slug }));
  } catch (error) {
    return [];
  }
}

export default async function Page({ params }: PageProps) {
  console.log('[DEBUG] SSR hit top-courses/[slug] with params:', params);
  const { slug } = await params;
  const data = await getCourseData(slug);

  return (
    <CourseDetailClient 
      slug={slug}
      course={data?.course || null} 
      relatedCourses={data?.relatedCourses || []} 
      offeringColleges={data?.offeringColleges || []}
    />
  );
}

