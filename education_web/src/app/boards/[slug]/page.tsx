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
  MapPin, Phone, Mail, Globe, Calendar, Users, Award,
  Building2, BookOpen, Star, CheckCircle
} from "lucide-react";
import { boards } from "@/features/boards/data";
import { CollegeCard } from "@/features/colleges/components/CollegeCard";
import { collegeService } from "@/services/college.service";

export async function generateStaticParams() {
  return boards.map((board) => ({
    slug: board.slug,
  }));
}

function mapBackendCollege(coll: any, index: number) {
  const rawType = (coll.type || "").toLowerCase();
  const mappedType: "Public" | "Private" = rawType === "private" ? "Private" : "Public";
  
  const hex = (coll._id ?? "").replace(/[^0-9a-fA-F]/g, "").slice(-8);
  const stableId = hex ? parseInt(hex, 16) : index + 1;

  return {
    id: stableId,
    dbId: coll._id,
    slug: coll.slug || coll._id || "",
    name: coll.name ?? "Unknown College",
    description: coll.description || "",
    shortDescription: coll.shortDescription || coll.description?.slice(0, 100) || "",
    image: (coll.bannerImage && typeof coll.bannerImage === "string" && coll.bannerImage.trim() !== "") ? coll.bannerImage : (coll.logo && typeof coll.logo === "string" && coll.logo.trim() !== "") ? coll.logo : "/placeholder.jpg",
        bannerImage: coll.bannerImage || "",
        logo: coll.logo || "",
    location: coll.location?.street || "",
    city: coll.location?.city || "",
    state: coll.location?.state || "",
    country: coll.location?.country || "India",
    type: mappedType,
    category: coll.category || "Engineering",
    founded: coll.establishedYear || 2000,
    students: coll.totalStudents || 0,
    internationalStudents: 0,
    courses: coll.courses?.length || 0,
    rating: coll.overallRating || 4.0,
    ranking: coll.ranking || 999,
    reviews: coll.totalReviews || 0,
    facilities: Array.isArray(coll.facilities) ? coll.facilities : [],
    highlights: [],
    exams: [],
    admissionRequirements: [],
    applicationDeadline: "",
    tuitionFee: {
      domestic: coll.avgFeePerYear ? `₹${coll.avgFeePerYear.toLocaleString()}/year` : "₹1,00,000/year",
      international: "₹2,00,000/year",
    },
  };
}

async function getRelatedColleges() {
  try {
    const res = await collegeService.getColleges({ limit: 3 });
    const list = res?.data?.data || [];
    return list.map((c: any, idx: number) => mapBackendCollege(c, idx));
  } catch (error) {
    return [];
  }
}

export default async function BoardDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const board = boards.find(b => b.slug === resolvedParams.slug);

  if (!board) {
    notFound();
  }

  const relatedColleges = await getRelatedColleges();

  return (
    <>
      <PageHeader
        title={board.name}
        subtitle={board.description}
        breadcrumbs={[
          { label: "Boards", href: "/boards" },
          { label: board.name }
        ]}
      />

      <main className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="relative bg-gradient-to-r from-slate-50 to-blue-50 py-12 border-b border-border">
          <Container>
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <Badge variant="default" className="bg-primary text-white border-primary">
                    {board.type}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold text-foreground">{board.rating}</span>
                    <span className="text-sm text-muted-foreground">({board.reviews} reviews)</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-muted-foreground mb-4">
                  <MapPin className="h-5 w-5" />
                  <span>{board.state}, India</span>
                </div>

                <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                  {board.description}
                </p>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    <span className="text-foreground">Est. {board.established}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <span className="text-foreground">{board.affiliation}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="relative h-48 w-48 rounded-3xl overflow-hidden shadow-xl">
                  <Image
                    src={board.image}
                    alt={board.name}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </Container>
        </div>

        <Container className="py-12">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* LEFT: Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* About */}
              <section>
                <SectionHeader title="About" subtitle={`${board.name} Overview`} className="mb-6" />
                <div className="prose prose-slate max-w-none">
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {board.description}
                  </p>
                </div>
              </section>

              {/* Courses Offered */}
              <section>
                <SectionHeader title="Courses Offered" className="mb-6" />
                <Card className="p-6">
                  <div className="flex flex-wrap gap-2">
                     {board.courses.map((course, i) => (
                       <Badge key={i} variant="default" className="bg-primary-50 text-primary border-primary-200 px-4 py-2">
                        <BookOpen className="mr-1.5 h-4 w-4" />
                        {course}
                      </Badge>
                    ))}
                  </div>
                </Card>
              </section>

              {/* Facilities */}
              <section>
                <SectionHeader title="Facilities" className="mb-6" />
                <div className="grid sm:grid-cols-2 gap-4">
                  {board.facilities.map((facility, i) => (
                    <Card key={i} className="p-4 flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
                      <span className="text-foreground">{facility}</span>
                    </Card>
                  ))}
                </div>
              </section>
            </div>

            {/* RIGHT: Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Contact Card */}
              <Card className="p-6 bg-gradient-to-br from-primary-50 to-secondary border-primary/10">
                <h3 className="text-lg font-bold text-foreground mb-4">Contact Information</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-foreground">Address</p>
                      <p className="text-sm text-muted-foreground">{board.address}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold text-foreground">Phone</p>
                      <p className="text-sm text-primary">{board.contact.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold text-foreground">Email</p>
                      <p className="text-sm text-primary">{board.contact.email}</p>
                    </div>
                  </div>
                  {board.contact.website && (
                    <div className="flex items-center gap-3">
                      <Globe className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-semibold text-foreground">Website</p>
                        <a href={board.contact.website} className="text-sm text-primary hover:underline">
                          {board.contact.website}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              {/* Quick Stats */}
              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Board Statistics</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-border">
                    <span className="text-muted-foreground">Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-bold text-foreground">{board.rating}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-border">
                    <span className="text-muted-foreground">Reviews</span>
                    <span className="font-semibold text-foreground">{board.reviews}</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-border">
                    <span className="text-muted-foreground">Established</span>
                    <span className="font-semibold text-foreground">{board.established}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Affiliation</span>
                    <span className="font-semibold text-foreground">{board.affiliation}</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </Container>

        {/* Related Colleges */}
        {relatedColleges.length > 0 && (
          <section className="py-16 bg-secondary">
            <Container>
              <SectionHeader
                title="Colleges Under This Board"
                subtitle={`Top institutions affiliated with ${board.name}`}
                className="mb-8"
              />
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {relatedColleges.map((college: any) => (
                  <CollegeCard key={college.id} college={college} />
                ))}
              </div>
            </Container>
          </section>
        )}
      </main>
    </>
  );
}
