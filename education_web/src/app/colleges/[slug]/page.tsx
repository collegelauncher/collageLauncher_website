import { CollegeDetailComponent } from "@/features/colleges/components/CollegeDetailPageV2";
import { collegeService } from "@/services/college.service";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  return <CollegeDetailComponent params={resolvedParams} />;
}

export async function generateStaticParams() {
  try {
    const res = await collegeService.getColleges({ limit: 1000 });
    const list = res?.data?.data || [];
    return list
      .filter((college: any) => college && typeof college.slug === "string" && college.slug.trim() !== "")
      .map((college: any) => ({ slug: college.slug }));
  } catch (error) {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  
  let college: any = null;
  try {
    const res = await collegeService.getCollegeDetail(resolvedParams.slug);
    if (res && res.success && res.data) {
      college = res.data;
    }
  } catch (error) {
    // Fallback to null
  }
  
          if (!college) {
      const fallbackName = resolvedParams.slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      return {
        title: `${fallbackName} - Admission 2026, Fees, Courses, Rankings | CollegeLauncher`,
        description: `Get complete details on ${fallbackName} Admissions 2026. Check out courses, fees structure, placements, rankings, reviews, and facilities. Apply Now!`,
    };
  }

  const collegeName = college.name || "";
  const description = college.description || "";
  const city = college.city || college.location?.city || "";
  const state = college.state || college.location?.state || "";
  const image = college.image || college.logo || "/placeholder.jpg";

          return {
      title: `${collegeName}, ${city} - Admission 2026, Fees, Courses, Rankings | CollegeLauncher`,
      description: `Get complete details on ${collegeName} ${city} Admissions 2026. Check out courses, fees structure, placements, rankings, reviews, and facilities. Apply Now!`,
    keywords: `${collegeName}, admissions, fees, courses, ranking, placements, ${city}, ${state}`,
    openGraph: {
      title: `${collegeName} - Admission 2026`,
      description: description,
      images: [image],
      type: "website",
    },
  };
}







