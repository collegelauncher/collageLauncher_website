import Image from "next/image";
import { Users, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import Link from "next/link";

const displayCourses = [
  {
    id: 1,
    title: "JEE Main Complete Preparation",
    category: "Engineering",
    description: "Comprehensive preparation for JEE Main with structured lectures, mock tests, and doubt resolution sessions.",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    price: 0,
    level: "Intermediate",
    students: 15420,
    lessons: 180,
    instructor: {
      name: "Er. Dinesh Kumar",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
    },
    slug: "jee-main-complete"
  },
  {
    id: 2,
    title: "NEET Biology Mastery",
    category: "Medical",
    description: "Master NEET Biology with video lectures, revision notes, and previous year paper analysis.",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    price: 0,
    level: "Beginner",
    students: 12850,
    lessons: 150,
    instructor: {
      name: "Dr. Priya Sharma",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
    },
    slug: "neet-biology-mastery"
  },
  {
    id: 3,
    title: "CUET Quantitative Aptitude",
    category: "Entrance Exams",
    description: "Build strong quantitative aptitude skills for CUET with practice problems and shortcut techniques.",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    price: 29.99,
    level: "All Levels",
    students: 8930,
    lessons: 95,
    instructor: {
      name: "Mr. Rahul Verma",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
    },
    slug: "cuet-quantitative-aptitude"
  },
  {
    id: 4,
    title: "CLAT Legal Reasoning",
    category: "Law",
    description: "Master legal reasoning for CLAT with case studies, legal principles, and critical thinking exercises.",
    image: "https://images.unsplash.com/photo-1505664194779-8beaceb93744?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    price: 49.99,
    level: "Advanced",
    students: 5620,
    lessons: 120,
    instructor: {
      name: "Adv. Meera Singh",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
    },
    slug: "clat-legal-reasoning"
  }
];

export function Courses() {
  return (
    <section className="bg-secondary py-8 md:py-12">
      <div className="container mx-auto px-4">
        <SectionHeader
          subtitle="Career Paths"
          title="Explore Popular Courses"
          buttonText="View All Courses"
          buttonLink="/top-courses"
          className="mb-6 md:mb-8"
        />

        {/* Mobile: horizontal scroll */}
        <div className="block md:hidden">
          <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 -mx-4 px-4">
            {displayCourses.map((course) => (
              <div key={course.id} className="flex-shrink-0 w-[240px] snap-start">
                <div className="group rounded-xl border border-border bg-background transition-all hover:border-primary/30 hover:shadow-md overflow-hidden">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={course.image || "/graphic-era.jpeg"}
                      alt={course.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 absolute inset-0"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        target.src = "/graphic-era.jpeg";
                      }}
                    />
                    <div className="absolute left-2 top-2 flex gap-1">
                      <span className="rounded-full bg-primary/90 px-2 py-0.5 text-[10px] font-medium text-white">
                        {course.level}
                      </span>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="text-[10px] text-primary font-medium mb-1">{course.category}</div>
                    <h3 className="mb-1.5 text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-[11px] text-muted-foreground mb-2 line-clamp-2">{course.description}</p>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-3">
                      <span className="flex items-center gap-0.5">
                        <Users className="h-3 w-3" />
                        {course.students.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <BookOpen className="h-3 w-3" />
                        {course.lessons} Lessons
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-7 w-7 rounded-full bg-secondary overflow-hidden">
                        <Image src={course.instructor.image} alt={course.instructor.name} width={28} height={28} className="object-cover" />
                      </div>
                      <span className="text-xs text-foreground truncate">{course.instructor.name}</span>
                    </div>
                    <Link href={`/courses/${course.slug}`}>
                      <Button variant="outline" size="sm" className="w-full text-[10px] py-1.5 h-auto">View Details</Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Desktop: grid layout */}
        <div className="hidden md:grid gap-4 md:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {displayCourses.map((course) => (
            <div
              key={course.id}
              className="group rounded-xl border border-border bg-background transition-all hover:border-primary/30 hover:shadow-md overflow-hidden"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={course.image || "/graphic-era.jpeg"}
                  alt={course.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 absolute inset-0"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.onerror = null;
                    target.src = "/graphic-era.jpeg";
                  }}
                />
                <div className="absolute left-3 top-3 flex gap-2">
                  <span className="rounded-full bg-primary/90 px-2.5 py-1 text-xs font-medium text-white">
                    {course.level}
                  </span>
                </div>
              </div>
              <div className="p-4 md:p-5">
                <div className="text-xs md:text-sm text-primary font-medium mb-1.5 md:mb-2">{course.category}</div>
                <h3 className="mb-2 md:mb-3 line-clamp-2 text-base md:text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                  {course.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-3 md:mb-4 line-clamp-2">{course.description}</p>
                <div className="flex items-center justify-between text-xs md:text-sm text-muted-foreground mb-3 md:mb-4">
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {course.students.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-4 w-4" />
                    {course.lessons} Lessons
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-3 md:mb-4">
                  <div className="h-8 w-8 rounded-full bg-secondary overflow-hidden">
                    <Image src={course.instructor.image} alt={course.instructor.name} width={32} height={32} className="object-cover" />
                  </div>
                  <span className="text-sm text-foreground">{course.instructor.name}</span>
                </div>
                <Link href={`/courses/${course.slug}`}>
                  <Button variant="outline" className="w-full text-sm">View Details</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
