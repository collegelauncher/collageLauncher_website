import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/shared/Badge";
import { Card } from "@/components/shared/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  Calendar, Clock, Award, Building2, Globe, FileText,
  CheckCircle, AlertCircle, ExternalLink, MessageCircle, BookOpen
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://lightseagreen-deer-821963.hostingersite.com/api"
    : "http://localhost:5000/api");

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const res = await fetch(`${API_URL}/public/exams?limit=100`);
    const data = await res.json();
    if (data.success && data.data?.data) {
      return data.data.data.map((exam: any) => ({
        slug: exam.slug,
      }));
    }
  } catch (e) {
    console.error("Failed to generate static params for exams:", e);
  }
  return [];
}

export default async function ExamDetailPage({ params }: PageProps) {
  const { slug } = await params;
  let exam: any = null;

  try {
    const res = await fetch(`${API_URL}/public/exams/${slug}`);
    const data = await res.json();
    if (data.success && data.data) {
      exam = data.data;
    }
  } catch (err) {
    console.error("Failed to fetch exam details from API:", err);
  }

  if (!exam) {
    notFound();
  }

  const categoryColors: Record<string, string> = {
    engineering: "bg-primary-500",
    medical: "bg-emerald-500",
    management: "bg-primary",
    law: "bg-rose-500",
    general: "bg-accent",
  };

  return (
    <>
      <PageHeader
        title={exam.name}
        subtitle={exam.description}
        breadcrumbs={[
          { label: "Exams", href: "/entrance-exams" },
          { label: exam.name }
        ]}
      />

      <main className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="relative bg-gradient-to-r from-slate-50 to-blue-50 py-12 border-b border-border">
          <Container>
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <Badge 
                    variant="default" 
                    className={`${categoryColors[exam.category]} text-white border-none`}
                  >
                    {exam.category.toUpperCase()}
                  </Badge>
                   <Badge variant="default">{exam.examLevel}</Badge>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  {exam.fullName}
                </h1>
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  {exam.description}
                </p>
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    <span>{exam.conductingBody}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    <span>{exam.frequency}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-primary" />
                    <span>{exam.rating} Rating</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="relative h-48 w-48 rounded-3xl bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center shadow-xl">
                  <FileText className="h-20 w-20 text-primary" />
                </div>
              </div>
            </div>
          </Container>
        </div>

        <Container className="py-12">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* LEFT: Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Eligibility */}
              <section>
                <SectionHeader title="Eligibility Criteria" className="mb-6" />
                <Card className="p-6">
                  <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Who can apply?
                  </h3>
                  <ul className="space-y-3">
                    {exam.eligibility.map((item: string, i: number) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="h-2 w-2 rounded-full bg-primary mt-2.5 shrink-0" />
                        <span className="text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </section>

              {/* Syllabus */}
              <section>
                <SectionHeader title="Syllabus" className="mb-6" />
                <Card className="p-6">
                  <div className="flex flex-wrap gap-2">
                    {exam.syllabus.map((topic: string, i: number) => (
                      <Badge key={i} variant="default" className="bg-primary-100 text-primary border-primary-200">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </Card>
              </section>

              {/* Important Dates */}
              <section>
                <SectionHeader title="Important Dates" className="mb-6" />
                <Card className="p-6">
                  <div className="space-y-4">
                    {exam.importantDates.map((date: { label: string; date: string }, i: number) => (
                      <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-secondary border border-border">
                        <span className="font-medium text-foreground">{date.label}</span>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="h-4 w-4 text-accent" />
                          <span>{date.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </section>
            </div>

            {/* RIGHT: Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Application Card */}
              <Card className="p-6 bg-gradient-to-br from-primary-50 to-secondary border-primary/10">
                <h3 className="text-lg font-bold text-foreground mb-4">Application Details</h3>
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Application Fee</span>
                    <span className="font-bold text-primary">{exam.applicationFee}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Exam Level</span>
                    <Badge variant="default">{exam.examLevel}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Frequency</span>
                    <span className="font-medium text-foreground">{exam.frequency}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <a href={exam.website} target="_blank" rel="noopener noreferrer">
                    <Button className="w-full rounded-full" size="lg">
                      <ExternalLink className="mr-2 h-5 w-5" />
                      Visit Official Website
                    </Button>
                  </a>
                  <Link href="/contact">
                    <Button variant="outline" size="lg" className="w-full rounded-full">
                      <MessageCircle className="mr-2 h-5 w-5" />
                      Get Exam Guidance
                    </Button>
                  </Link>
                </div>
              </Card>

              {/* Quick Links */}
              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Quick Links</h3>
                <div className="space-y-3">
                  <a
                    href="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary transition-colors"
                  >
                    <span className="text-foreground text-sm font-medium">Download Syllabus PDF</span>
                    <FileText className="h-4 w-4 text-primary" />
                  </a>
                  <a
                    href="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary transition-colors"
                  >
                    <span className="text-foreground text-sm font-medium">Previous Year Papers</span>
                    <FileText className="h-4 w-4 text-primary" />
                  </a>
                  <a
                    href="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary transition-colors"
                  >
                    <span className="text-foreground text-sm font-medium">Study Material</span>
                    <BookOpen className="h-4 w-4 text-primary" />
                  </a>
                </div>
              </Card>
            </div>
          </div>
        </Container>

        {/* CTA Section */}
        <section className="bg-gradient-to-r from-primary-topbar to-primary py-16 text-white">
          <Container>
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="mb-4 text-3xl md:text-4xl font-bold">
                Need Help With {exam.name}?
              </h2>
              <p className="mb-8 text-lg text-primary-100 leading-relaxed">
                Our expert counselors can help you prepare and apply. Get personalized guidance today!
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/contact">
                  <Button size="lg" className="bg-background text-primary hover:bg-primary-50 font-semibold rounded-full">
                    Get Counseling
                  </Button>
                </Link>
                <Link href="/top-courses">
                  <Button size="lg" variant="outline" className="border-2 border-white/40 text-white hover:bg-background/10 font-semibold rounded-full backdrop-blur-sm">
                    Browse Prep Courses
                  </Button>
                </Link>
              </div>
            </div>
          </Container>
        </section>
      </main>
    </>
  );
}
