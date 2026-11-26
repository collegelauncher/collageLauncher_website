import { collegeService } from "@/services/college.service";
import { mapCollegesToCourses, findCourseBySlug } from "@/features/colleges/hooks/useApiCourses";
import CourseDetailClient from "@/features/courses/components/CourseDetailPage";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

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

async function getCourseData(slug: string) {
  try {
    const res = await collegeService.getColleges({ limit: 1000 });
    const collegesList = res?.data?.data || [];
    
    // Map colleges to format expected by mapCollegesToCourses
    const courses = mapCollegesToCourses(collegesList.map((coll: any) => ({
      ...coll,
      slug: mapCollegeSlug(coll),
      apiCourses: coll.courses || []
    })));
    
    const course = findCourseBySlug(courses, slug);
    if (!course) return null;
    
    const relatedCourses = courses
      .filter(c => c.slug !== slug && c.category === course.category)
      .slice(0, 3);
      
    return { course, relatedCourses };
  } catch (error) {
    console.error("Error fetching course data on server:", error);
    return null;
  }
}

export async function generateStaticParams() {
  try {
    const res = await collegeService.getColleges({ limit: 1000 });
    const collegesList = res?.data?.data || [];
    const courses = mapCollegesToCourses(collegesList.map((coll: any) => ({
      ...coll,
      slug: mapCollegeSlug(coll),
      apiCourses: coll.courses || []
    })));
    return courses
      .filter((course: any) => course && typeof course.slug === "string" && course.slug.trim() !== "")
      .map(course => ({ slug: course.slug }));
  } catch (error) {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const data = await getCourseData(slug);
  
  if (!data?.course) {
    return {
      title: "Course Not Found",
    };
  }

  return {
    title: `${data.course.title} - Course Details`,
    description: data.course.description,
  };
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getCourseData(slug);

  return <CourseDetailClient slug={slug} course={data?.course || null} relatedCourses={data?.relatedCourses || []} />;
}
