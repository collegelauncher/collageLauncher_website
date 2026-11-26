"use client";

import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { StatCard } from "@/components/ui/StatCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PageHeader, CmsContentOrFallback } from "@/components/common";
import { Button } from "@/components/ui/Button";

import {
  Users,
  GraduationCap,
  TrendingUp,
  Globe,
  CheckCircle2,
  ArrowRight,
  Target,
  Heart,
  Lightbulb,
  Calendar,
  Star,
  Quote,
  Award,
  BookOpen
} from "lucide-react";

const STATS = [
  { icon: Users, value: "10,000+", label: "Students Guided", color: "blue" },
  { icon: GraduationCap, value: "500+", label: "Colleges Listed", color: "orange" },
  { icon: TrendingUp, value: "98%", label: "Success Rate", color: "green" },
  { icon: Globe, value: "50+", label: "Courses Available", color: "purple" },
];

const VALUES = [
  {
    icon: Target,
    title: "Excellence",
    description: "We strive for excellence in everything we do, from college matching to counseling services.",
    color: "bg-primary-500"
  },
  {
    icon: Heart,
    title: "Compassion",
    description: "We understand each student's unique journey and provide personalized support.",
    color: "bg-red-500"
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description: "We use cutting-edge technology to make the admission process seamless and efficient.",
    color: "bg-yellow-500"
  },
  {
    icon: Award,
    title: "Integrity",
    description: "We provide transparent, honest guidance with no hidden costs or false promises.",
    color: "bg-green-500"
  },
];

const MILESTONES = [
  { year: "2015", title: "Founded", description: "Started with a mission to simplify college admissions" },
  { year: "2018", title: "10,000 Students", description: "Reached milestone of helping 10K students" },
  { year: "2021", title: "500+ Colleges", description: "Expanded network to 500+ partner institutions" },
  { year: "2025", title: "AI-Powered", description: "Launched AI-based college recommendation engine" },
];

const TESTIMONIALS = [
  {
    name: "Priya Sharma",
    role: "Engineering Student, IIT Bombay",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    text: "This platform made my admission process so easy. I applied to 3 colleges in one go! The expert guidance helped me choose the right institute.",
    rating: 5
  },
  {
    name: "Amit Kumar",
    role: "Parent, Delhi",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
    text: "As a parent, I wanted the best for my daughter. This portal provided comprehensive details about all top colleges in India.",
    rating: 5
  },
  {
    name: "Sneha Reddy",
    role: "MBA Student, IIM Ahmedabad",
    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=100&h=100&fit=crop",
    text: "The college comparison feature is amazing! I could easily compare fees, placements, and infrastructure.",
    rating: 5
  },
];

export default function AboutPage() {
  const fallback = (
    <>
      <PageHeader
        title="About EduPortal"
        subtitle="Your trusted partner in finding the right college and course for your future career"
        breadcrumbs={[{ label: "About" }]}
      />

      {/* ===== MISSION SECTION ===== */}
      <section className="py-20 bg-background">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* LEFT: Image */}
            <div className="relative w-full">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400&h=250&fit=crop"
                  alt="Students collaborating"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-6 -right-6 rounded-2xl bg-gradient-to-br from-primary to-primary-light p-6 shadow-2xl border border-primary-500/20">
                <p className="text-4xl font-bold text-white">10K+</p>
                <p className="text-sm text-primary-100 font-medium">Students Helped</p>
              </div>
              {/* Decorative elements */}
              <div className="absolute -top-6 -left-6 w-32 h-32 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full opacity-60 blur-2xl" />
            </div>

            {/* RIGHT: Content */}
            <div>
              <span className="inline-block rounded-full bg-primary-100 text-primary px-4 py-1.5 text-sm font-semibold mb-4">
                About Us
              </span>

              <h2 className="mb-6 text-3xl md:text-4xl font-bold text-foreground leading-tight">
                Helping Students Choose the Right College with Confidence
              </h2>

              <p className="mb-6 text-muted-foreground text-lg leading-relaxed">
                At CollegeLauncher, we believe every student deserves access to the right information at the right time.
              </p>

              <p className="mb-8 text-muted-foreground text-lg leading-relaxed">
                Built and backed by <span className="font-semibold text-foreground">PANTECH India</span>, we&apos;ve created a platform where discovering, comparing, and applying to colleges is simple and transparent — because the decision of where to spend the next three or four years of your life is too important to leave to guesswork.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {VALUES.map((value, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-4 rounded-xl bg-secondary hover:bg-secondary transition-colors group"
                  >
                    <div
                      className={`${value.color} p-2.5 rounded-lg text-white shadow-md group-hover:scale-110 transition-transform`}
                    >
                      <value.icon className="h-5 w-5" />
                    </div>

                    <div>
                      <h4 className="font-semibold text-foreground text-sm">
                        {value.title}
                      </h4>

                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {value.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </Container>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section className="bg-gradient-to-br bg-secondary py-16">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat, i) => (
              <div
                key={i}
                className="group relative bg-background rounded-2xl p-8 text-center border border-border hover:border-primary/20 hover:shadow-xl transition-all duration-300 overflow-hidden"
              >
                {/* Background decoration */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-light text-accent group-hover:bg-gradient-to-br group-hover:from-orange-500 group-hover:to-orange-600 group-hover:text-white transition-all duration-300 shadow-md">
                    <stat.icon className="h-8 w-8" />
                  </div>
                  <p className="text-4xl font-bold text-foreground mb-2">{stat.value}</p>
                  <p className="text-muted-foreground font-medium">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ===== TIMELINE / JOURNEY SECTION ===== */}
      <section className="py-20 bg-background">
        <Container>
          <SectionHeader
            title="Our Journey"
            subtitle="From a small startup to India's leading education portal"
            className="mb-16"
          />

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary-200 via-primary to-accent transform md:-translate-x-1/2" />

            <div className="space-y-12">
              {MILESTONES.map((milestone, index) => (
                <div
                  key={index}
                  className={`relative flex items-center gap-8 ${index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}
                >
                  {/* Content box */}
                  <div className={`flex-1 ml-16 md:ml-0 ${index % 2 === 0 ? "md:text-right" : "md:text-left"}`}>
                    <div className="bg-secondary rounded-2xl p-6 md:p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all group inline-block max-w-md">
                      <span className="inline-block bg-gradient-to-r from-primary to-primary-light text-white text-sm font-bold px-4 py-1.5 rounded-full mb-3">
                        {milestone.year}
                      </span>
                      <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                        {milestone.title}
                      </h3>
                      <p className="text-muted-foreground">{milestone.description}</p>
                    </div>
                  </div>

                  {/* Timeline dot */}
                  <div className="absolute top-7 left-6 md:left-1/2 w-4 h-4 bg-accent rounded-full border-4 border-background shadow-lg -translate-x-1/2" />
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ===== WHY CHOOSE US (ENHANCED) ===== */}
      <section className="py-20 bg-gradient-to-b from-slate-50 to-white">
        <Container>
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* LEFT: Image Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl shadow-lg">
                  <Image
                    src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&h=300&fit=crop"
                    alt="Classroom"
                    width={400}
                    height={300}
                    className="object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="overflow-hidden rounded-2xl shadow-lg">
                  <Image
                    src="https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400&h=250&fit=crop"
                    alt="Library"
                    width={400}
                    height={250}
                    className="object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="overflow-hidden rounded-2xl shadow-lg">
                  <Image
                    src="https://images.unsplash.com/photo-1530099486328-e021101a494a?w=400&h=300&fit=crop"
                    alt="Lab"
                    width={400}
                    height={300}
                    className="object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="overflow-hidden rounded-2xl shadow-lg">
                  <Image
                    src="https://images.unsplash.com/photo-1577896851231-70ef18881754?w=400&h=250&fit=crop"
                    alt="Students"
                    width={400}
                    height={250}
                    className="object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT: Features */}
            <div>
              <span className="inline-block rounded-full bg-accent-light text-accent-hover px-4 py-1.5 text-sm font-semibold mb-4">
                Why Choose Us
              </span>
              <h2 className="mb-6 text-3xl md:text-4xl font-bold text-foreground">
                A Platform Built for Student Success
              </h2>
              <p className="mb-8 text-muted-foreground text-lg leading-relaxed">
                We combine technology with human expertise to provide end-to-end support for your education journey.
              </p>

              <div className="space-y-6">
                {[
                  {
                    icon: CheckCircle2,
                    title: "Verified College Information",
                    desc: "Every college profile is verified for authenticity with up-to-date details."
                  },
                  {
                    icon: BookOpen,
                    title: "Expert Career Counseling",
                    desc: "Talk to experienced counselors who understand your aspirations and guide you."
                  },
                  {
                    icon: TrendingUp,
                    title: "Transparent Fee Structure",
                    desc: "No hidden costs. Complete breakdown of fees, scholarships, and financial aid."
                  },
                  {
                    icon: Users,
                    title: "Real Student Reviews",
                    desc: "Authentic reviews from actual students help you make informed decisions."
                  },
                  {
                    icon: Heart,
                    title: "End-to-End Support",
                    desc: "From college selection to admission completion, we're with you every step."
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4 group">
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary-100 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                      <item.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-1 text-lg">{item.title}</h4>
                      <p className="text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ===== TESTIMONIALS SECTION ===== */}
      <section className="py-20 bg-secondary">
        <Container>
          <SectionHeader
            title="What Our Students Say"
            subtitle="Success Stories from Across India"
            className="mb-12"
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {TESTIMONIALS.map((testimonial, i) => (
              <div
                key={i}
                className="group bg-background rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-border hover:border-primary/20 relative overflow-hidden"
              >
                <Quote className="absolute top-6 right-6 h-12 w-12 text-primary-100" />
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, starIdx) => (
                    <Star key={starIdx} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  "{testimonial.text}"
                </p>
                <div className="flex items-center gap-4 pt-6 border-t border-border">
                  <div className="h-14 w-14 rounded-full overflow-hidden ring-4 ring-slate-50 group-hover:ring-primary-100 transition-colors">
                    <Image
                      src={testimonial.image}
                      alt={testimonial.name}
                      width={56}
                      height={56}
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="bg-gradient-to-r from-primary-topbar to-primary py-20 text-white relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(249,115,22,0.1),transparent_50%)]" />

        <Container className="relative">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="mb-4 text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight">
              Ready to Start Your Journey?
            </h2>
            <p className="mb-8 text-lg md:text-xl text-primary-100 leading-relaxed">
              Join thousands of students who found their dream college through EduPortal. Get started today!
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/contact">
                <Button
                  size="lg"
                  className="h-12 md:h-14 px-8 bg-background text-primary hover:bg-primary-50 font-semibold rounded-full shadow-xl hover:shadow-2xl transition-all"
                >
                  Get Free Counseling
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/colleges">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 md:h-14 px-8 border-2 border-white/40 text-white hover:bg-background/10 hover:border-white/60 font-semibold rounded-full backdrop-blur-sm transition-all"
                >
                  Browse Colleges
                </Button>
              </Link>
            </div>

            {/* Contact info */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-primary-100">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-accent" />
                <span>10,000+ Students Trust Us</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-accent" />
                <span>Est. 2015</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="h-5 w-5 text-accent" />
                <span>4.9/5 Rating</span>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );

  return <CmsContentOrFallback slug="about" fallback={fallback} />;
}
