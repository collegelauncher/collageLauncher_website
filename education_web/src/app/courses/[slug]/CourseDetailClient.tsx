"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Users, BookOpen, Clock, Star, Award, Globe, CheckCircle, ArrowRight, PlayCircle, Sparkles, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card, CardContent } from "@/components/ui/Card";
import type { Course } from "@/types";

interface CourseDetailClientProps {
  course: Course;
  relatedCourses: Course[];
}

export default function CourseDetailClient({ course, relatedCourses }: CourseDetailClientProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const discount = course.originalPrice
    ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
    : 0;

  const stats = [
    { icon: Users, label: "Students Enrolled", value: course.students.toLocaleString(), color: "bg-primary-100 text-primary" },
    { icon: BookOpen, label: "Lessons", value: course.lessons.toString(), color: "bg-green-100 text-green-600" },
    { icon: Clock, label: "Duration", value: course.duration, color: "bg-purple-100 text-purple-600" },
    { icon: Star, label: "Rating", value: course.rating.toFixed(1), color: "bg-yellow-100 text-yellow-600" },
    { icon: Award, label: "Certificate", value: "Yes", color: "bg-accent-light text-accent" },
    { icon: Globe, label: "Language", value: course.language, color: "bg-red-100 text-red-600" },
  ];

  const curriculumItems = course.curriculum || course.features || [
    "Introduction to the subject",
    "Core concepts and fundamentals",
    "Practical applications",
    "Projects and assignments",
    "Final assessment"
  ];

  return (
    <>
      <PageHeader
        title={course.title}
        subtitle={course.shortDescription}
        breadcrumbs={[{ label: "Courses", href: "/top-courses" }, { label: course.title }]}
      />

      {/* Hero Image Section */}
      <section className="relative -mt-8">
        <div className="relative h-[350px] md:h-[450px] w-full overflow-hidden rounded-b-3xl">
          <img
            src={course.image || "/graphic-era.jpeg"}
            alt={course.title}
            className="w-full h-full object-cover absolute inset-0"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = "/graphic-era.jpeg";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent pointer-events-none" />
        </div>

        {/* Floating Info Card */}
        <Container className="relative -mt-32">
          <div className="bg-background rounded-2xl shadow-lg border border-border p-6 md:p-8 max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  <Badge variant={course.level === "Beginner" ? "default" : course.level === "Intermediate" ? "orange" : "purple"} size="lg">
                    {course.level}
                  </Badge>
                  {course.price === 0 && (
                    <Badge variant="success" size="lg">
                      Free
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-6 text-foreground">
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                    <span className="font-semibold">{course.rating}</span>
                    <span className="text-muted-foreground">({course.reviews} reviews)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary-500" />
                    <span className="font-semibold">{course.students.toLocaleString()} students</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-gradient-to-r from-primary to-primary-light text-white px-6 py-4 rounded-xl shadow-lg">
                <div>
                  <p className="text-3xl font-bold">{course.price === 0 ? "Free" : `$${course.price}`}</p>
                  {course.price > 0 && course.originalPrice && (
                    <p className="text-primary-100 text-sm line-through">${course.originalPrice}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="mt-16">
        {/* Key Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-16">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="group relative bg-background rounded-2xl p-4 text-center border border-border hover:border-primary/20 hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className={`mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl ${stat.color} shadow-md`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <p className="text-lg font-bold text-foreground mb-1">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* About Course */}
        <SectionHeader title="About This Course" subtitle="Course overview" className="mb-8" />
        <div className="bg-secondary rounded-2xl p-6 md:p-8 mb-16 border border-border">
          <p className="text-base md:text-lg leading-relaxed text-muted-foreground">
            {course.description}
          </p>
        </div>

        {/* What You'll Learn */}
        {(course.objectives || course.whatYouLearn) && (
          <>
            <SectionHeader title="What You'll Learn" subtitle="Key outcomes" className="mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
              {(course.objectives || course.whatYouLearn || []).map((item, index) => (
                <div key={index} className="flex items-start gap-3 p-4 rounded-xl bg-secondary hover:bg-secondary transition-colors group">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                  <p className="text-sm md:text-base font-medium text-foreground">{item}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Course Curriculum */}
        <SectionHeader title="Course Curriculum" subtitle={`${course.lessons} lessons • ${course.duration}`} className="mb-8" />
        <div className="bg-background rounded-2xl border border-border mb-16 overflow-hidden">
          <div className="divide-y divide-slate-100">
            {curriculumItems.map((item, index) => (
              <div key={index} className="flex items-center gap-4 p-4 hover:bg-secondary transition-colors group">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary font-semibold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{item}</p>
                </div>
                <PlayCircle className="h-5 w-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </div>

        {/* Instructor Info */}
        <SectionHeader title="Instructor" subtitle="Your course mentor" className="mb-8" />
        <Card className="mb-16 bg-background border-border">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <div className="h-20 w-20 md:h-24 md:w-24 rounded-full overflow-hidden ring-4 ring-slate-100 flex-shrink-0">
                <Image src={course.instructor.image} alt={course.instructor.name} width={96} height={96} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-foreground mb-2">{course.instructor.name}</h3>
                <p className="text-muted-foreground mb-4">Expert instructor with extensive industry experience</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    {course.rating} Rating
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-primary-500" />
                    {course.students.toLocaleString()} Students
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Course Features */}
        {course.features && course.features.length > 0 && (
          <>
            <SectionHeader title="Course Features" subtitle="What's included" className="mb-8" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
              {course.features.map((feature, index) => (
                <div key={index} className="flex items-center gap-3 p-4 rounded-xl bg-secondary border border-border">
                  <CheckCircle className="h-6 w-6 text-primary flex-shrink-0" />
                  <span className="text-sm font-medium text-foreground">{feature}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Related Courses */}
        {relatedCourses.length > 0 && (
          <>
            <SectionHeader title="Related Courses" subtitle="You might also like" className="mb-8" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedCourses.map((relatedCourse) => (
                <Link href={`/courses/${relatedCourse.slug}`} key={relatedCourse.id} className="block group">
                  <Card className="h-full flex flex-col overflow-hidden rounded-2xl border border-border hover:border-primary/30 hover:shadow-lg transition-all bg-background">
                    <div className="relative h-40 w-full overflow-hidden">
                      <img
                        src={relatedCourse.image || "/graphic-era.jpeg"}
                        alt={relatedCourse.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.onerror = null;
                          target.src = "/graphic-era.jpeg";
                        }}
                      />
                      <div className="absolute left-3 top-3 flex gap-2">
                        <span className="rounded-full bg-primary/90 px-2.5 py-1 text-xs font-medium text-white">
                          {relatedCourse.level}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span className="rounded-full px-2.5 py-1 text-xs font-medium bg-primary/80 text-white backdrop-blur-sm">
                          {relatedCourse.price === 0 ? "Free" : `$${relatedCourse.price}`}
                        </span>
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="text-xs text-primary font-medium mb-2">{relatedCourse.category}</div>
                      <h3 className="mb-2 text-base font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {relatedCourse.title}
                      </h3>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                        <span className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          {relatedCourse.rating}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {relatedCourse.students.toLocaleString()}
                        </span>
                      </div>
                      <div className="mt-auto flex items-center justify-between">
                        <span className="font-bold text-primary">{relatedCourse.price === 0 ? "Free" : `$${relatedCourse.price}`}</span>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )}
      </Container>

      {/* CTA Banner */}
      <section className="bg-gradient-to-r from-primary-topbar to-primary py-16 text-white relative overflow-hidden mt-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.2),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(249,115,22,0.15),transparent_50%)]" />

        <Container className="relative">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="mb-4 text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight">
              Ready to Start Learning?
            </h2>
            <p className="mb-8 text-base md:text-lg text-primary-100 leading-relaxed">
              Join {course.students.toLocaleString()} students and master {course.title.split(' ').slice(0, 3).join(' ')}...
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                className="h-12 md:h-14 px-8 bg-background text-primary hover:bg-primary-50 font-semibold rounded-full shadow-xl hover:shadow-2xl transition-all"
              >
                Enroll Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Link href="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 md:h-14 px-8 border-2 border-white/40 text-white hover:bg-background/10 hover:border-white/60 font-semibold rounded-full backdrop-blur-sm transition-all"
                >
                  Ask a Question
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
