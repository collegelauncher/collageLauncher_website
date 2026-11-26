import { CollegeDetailComponent } from "@/features/colleges/components/CollegeDetailPage";
import { collegeService } from "@/services/college.service";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  return (
    <CollegeDetailComponent
      params={resolvedParams}
      categoryLabel="Study Abroad"
      categoryBreadcrumb={{ label: "Study Abroad", href: "/go-abroad" }}
    />
  );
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
