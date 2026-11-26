"use client";

import { useCourseBySlug } from "@/features/colleges/hooks/useApiCourses";
import { getCourseSpecificImage } from "@/utils/courseImage";

import { useState, useContext, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Users, Star, Award, BookOpen, CheckCircle, ArrowRight, PlayCircle, Building2, Globe, FileText, HelpCircle, PhoneCall, Plus } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { ApplyModal } from "@/features/apply/components/ApplyModal";
import { ApplicationContext } from "@/context/ApplicationContext";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

interface CourseDetailClientProps {
  course?: any;
  slug?: string;
  relatedCourses?: any[];
  offeringColleges?: any[];
}

const cdStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,wght@0,300;0,400;0,600;0,700;0,800;0,900;1,400&display=swap');
  
  .cd-root * {
    box-sizing: border-box;
  }
  .cd-root {
    font-family: 'Nunito Sans', sans-serif;
    background: #f4f5f8;
    color: #333;
    font-size: 14px;
    line-height: 1.5;
    padding-bottom: 90px;
  }
  .cd-root a {
    text-decoration: none;
    color: inherit;
  }
  .cd-root ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .cd-root button {
    font-family: 'Nunito Sans', sans-serif;
    cursor: pointer;
  }

  /* Breadcrumb override */
  .cd-breadcrumb {
    background: #fff;
    border-bottom: 1px solid #ebebeb;
    padding: 10px 0;
  }
  .cd-breadcrumb-inner {
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 20px;
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: #888;
  }
  .cd-breadcrumb-inner a {
    color: #1c4ecb;
    font-weight: 700;
  }
  .cd-breadcrumb-inner span {
    color: #ccc;
  }

  /* HERO LAYOUT */
  .cd-hero-section {
    background: #fff;
    border-bottom: 1px solid #ebebeb;
  }
  .cd-hero-inner {
    max-width: 1280px;
    margin: 0 auto;
    padding: 24px 20px;
  }
  .cd-hero-layout {
    display: grid;
    grid-template-columns: 1fr 420px;
    gap: 24px;
    align-items: start;
  }
  @media (max-width: 991px) {
    .cd-hero-layout {
      grid-template-columns: 1fr;
      gap: 20px;
    }
  }
  .cd-hero-left {}
  .cd-hero-top-row {
    display: flex;
    gap: 16px;
    align-items: flex-start;
    margin-bottom: 14px;
  }
  .cd-college-logo {
    width: 76px;
    height: 76px;
    border-radius: 10px;
    border: 1.5px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff;
    flex-shrink: 0;
    font-size: 28px;
    font-weight: 800;
    color: #1c4ecb;
  }
  .cd-hero-title {
    font-size: 22px;
    font-weight: 900;
    color: #1a1a2e;
    line-height: 1.3;
    margin-bottom: 6px;
  }
  .cd-rating-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
  }
  .cd-rating-badge {
    background: #f47d21;
    color: #fff;
    font-size: 13px;
    font-weight: 800;
    padding: 3px 10px;
    border-radius: 20px;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .cd-review-link {
    font-size: 13px;
    color: #1c4ecb;
    font-weight: 700;
  }
  .cd-about-hero {
    font-size: 13px;
    color: #555;
    line-height: 1.7;
    margin-bottom: 12px;
  }
  .cd-hero-btns {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 16px;
  }
  .cd-btn-brochure-hero {
    padding: 9px 20px;
    border: 2px solid #1c4ecb;
    border-radius: 7px;
    color: #1c4ecb;
    font-size: 13px;
    font-weight: 700;
    background: #fff;
    transition: all 0.2s;
  }
  .cd-btn-brochure-hero:hover {
    background: #eef2ff;
  }
  .cd-btn-shortlist-hero {
    padding: 9px 20px;
    background: #1c4ecb;
    border: none;
    border-radius: 7px;
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    transition: all 0.2s;
  }
  .cd-btn-shortlist-hero:hover {
    background: #153d9e;
  }

  /* HERO RIGHT - Image with floating badges */
  .cd-hero-right {
    position: relative;
  }
  .cd-main-img {
    width: 100%;
    height: 260px;
    border-radius: 14px;
    overflow: hidden;
    position: relative;
    background: linear-gradient(135deg, #c8d6f0, #b8ccf0);
  }
  .cd-main-img img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .cd-badge {
    position: absolute;
    background: rgba(255, 255, 255, 0.97);
    border-radius: 10px;
    padding: 8px 14px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  }
  .cd-badge .badge-label {
    font-size: 10px;
    color: #888;
    font-weight: 600;
    text-transform: uppercase;
  }
  .cd-badge .badge-val {
    font-size: 15px;
    font-weight: 900;
    color: #1a1a2e;
  }
  .cd-badge-nirf {
    top: 14px;
    left: 14px;
  }
  .cd-badge-nirf .badge-val {
    color: #1c4ecb;
  }
  .cd-badge-est {
    top: 14px;
    right: 14px;
  }
  .cd-badge-pkg {
    bottom: 14px;
    left: 14px;
  }
  .cd-badge-type {
    bottom: 14px;
    right: 14px;
  }

  /* STATS BAR */
  .cd-stats-bar {
    display: flex;
    border-top: 1px solid #ebebeb;
    margin-top: 16px;
  }
  .cd-stat-col {
    flex: 1;
    padding: 12px 8px;
    text-align: center;
    border-right: 1px solid #ebebeb;
  }
  .cd-stat-col:last-child {
    border-right: none;
  }
  .cd-stat-val {
    font-size: 17px;
    font-weight: 900;
    color: #1c4ecb;
  }
  .cd-stat-lbl {
    font-size: 10px;
    color: #888;
    margin-top: 2px;
    font-weight: 600;
  }

  /* MAIN WRAP */
  .cd-main-wrap {
    max-width: 1280px;
    margin: 0 auto;
    padding: 24px 20px;
    display: grid;
    grid-template-columns: 1fr 310px;
    gap: 20px;
    align-items: start;
  }
  @media (max-width: 991px) {
    .cd-main-wrap {
      grid-template-columns: 1fr;
      gap: 20px;
    }
  }
  .cd-left-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .cd-right-col {
    position: sticky;
    top: 116px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  /* CARD STYLING */
  .cd-card {
    background: #fff;
    border-radius: 10px;
    border: 1px solid #e8e8e8;
    overflow: hidden;
  }
  .cd-card-head {
    padding: 14px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #f0f0f0;
    background: #fafafa;
  }
  .cd-card-head h2 {
    font-size: 15px;
    font-weight: 900;
    color: #1a1a2e;
    margin: 0;
  }
  .cd-card-body {
    padding: 18px;
  }

  /* WIDGETS */
  .cd-broch-widget {
    background: linear-gradient(135deg, #fffbf7, #fff5ea);
    border: 1px solid #fde3c5;
    border-radius: 10px;
    padding: 18px;
    text-align: center;
  }
  .cd-broch-title {
    font-size: 14px;
    font-weight: 900;
    color: #d9530b;
    margin-bottom: 6px;
  }
  .cd-broch-sub {
    font-size: 11.5px;
    color: #7e522d;
    margin-bottom: 12px;
    line-height: 1.45;
  }
  .cd-broch-dl-btn {
    background: #f47d21;
    color: #fff;
    border: none;
    border-radius: 6px;
    padding: 8px 18px;
    font-size: 12.5px;
    font-weight: 700;
    width: 100%;
    transition: all 0.2s;
  }
  .cd-broch-dl-btn:hover {
    background: #dd6b16;
  }

  .cd-expert-widget {
    background: #f0f4ff;
    border: 1px solid #dde4f7;
    border-radius: 10px;
    padding: 18px;
    text-align: center;
  }
  .cd-expert-img {
    font-size: 28px;
    margin-bottom: 6px;
  }
  .cd-expert-title {
    font-size: 14px;
    font-weight: 900;
    color: #1c4ecb;
    margin-bottom: 6px;
  }
  .cd-expert-sub {
    font-size: 11.5px;
    color: #556b9c;
    margin-bottom: 12px;
    line-height: 1.5;
  }
  .cd-expert-btn {
    background: #1c4ecb;
    color: #fff;
    border: none;
    border-radius: 6px;
    padding: 8px 18px;
    font-size: 12.5px;
    font-weight: 700;
    width: 100%;
    transition: all 0.2s;
  }
  .cd-expert-btn:hover {
    background: #153d9e;
  }

  .cd-sb-card {
    background: #fff;
    border-radius: 10px;
    border: 1px solid #e8e8e8;
    overflow: hidden;
  }
  .cd-sb-head {
    padding: 12px 16px;
    background: #1a1a2e;
    color: #fff;
  }
  .cd-sb-head h3 {
    font-size: 13px;
    font-weight: 800;
    margin: 0;
    color: #fff;
  }
  .cd-sb-stats {
    padding: 6px 0;
  }
  .cd-sb-stat-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    border-bottom: 1px solid #f4f4f4;
  }
  .cd-sb-stat-row:last-child {
    border-bottom: none;
  }
  .cd-sb-stat-label {
    font-size: 11.5px;
    color: #777;
    font-weight: 600;
  }
  .cd-sb-stat-val {
    font-size: 12.5px;
    font-weight: 700;
    color: #333;
    margin-left: auto;
  }

  /* Curriculum Listing style */
  .cd-curr-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    border-radius: 8px;
    border: 1px solid #f0f0f0;
    margin-bottom: 8px;
    transition: all 0.2s;
  }
  .cd-curr-item:hover {
    border-color: #1c4ecb;
    background: #fafbff;
  }
  .cd-curr-num {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #eef2ff;
    color: #1c4ecb;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 800;
  }
  .cd-curr-text {
    font-size: 12.5px;
    font-weight: 700;
    color: #333;
  }
  
  /* Bottom Fixed Bar */
  .cd-bottom-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 100;
    background: #fff;
    border-top: 1px solid #e2e8f0;
    box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
    padding: 12px 0;
  }
  .cd-bottom-inner {
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 20px;
    display: flex;
    gap: 12px;
    justify-content: center;
  }
  .cd-bottom-btn-outline {
    flex: 1;
    max-width: 200px;
    border: 2px solid #1c4ecb;
    background: #fff;
    color: #1c4ecb;
    font-weight: 700;
    font-size: 13px;
    padding: 9px 0;
    border-radius: 6px;
    text-align: center;
    transition: all 0.2s;
  }
  .cd-bottom-btn-outline:hover {
    background: #eef2ff;
  }
  .cd-bottom-btn-fill {
    flex: 1;
    max-width: 200px;
    border: none;
    background: #1c4ecb;
    color: #fff;
    font-weight: 700;
    font-size: 13px;
    padding: 9px 0;
    border-radius: 6px;
    text-align: center;
    transition: all 0.2s;
  }
  .cd-bottom-btn-fill:hover {
    background: #153d9e;
  }
`;

// Resolve category-tailored educational image for courses (BTech, MBA, MCA, etc.)
function getCourseImage(course: any) {
  return getCourseSpecificImage(course, course.image);
}

export default function CourseDetailClient({ 
  course: initialCourse, 
  slug, 
  relatedCourses: initialRelated = [], 
  offeringColleges: initialOffering = [] 
}: CourseDetailClientProps) {
  const { course: clientCourse, relatedCourses: clientRelated, isLoading } = useCourseBySlug(
    !initialCourse && slug ? slug : "",
    3
  );

  const course = initialCourse || clientCourse;
  const relatedCourses = initialCourse ? initialRelated : clientRelated;
  const offeringColleges = initialOffering;

  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();
  const context = useContext(ApplicationContext);
  const router = useRouter();

  const stableCollegeId = course?.id ? course.id.split("-")[0] : "";
  const isInContext = isAuthenticated && context && context.draft.selectedColleges.includes(stableCollegeId);
  const [isApplied, setIsApplied] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !course) {
      setIsApplied(false);
      return;
    }
    if (typeof window === "undefined") return;
    const savedStr = window.localStorage.getItem("college_data");
    const saved = savedStr ? JSON.parse(savedStr) : [];
    const isSaved = saved.some((c: any) => c.id === stableCollegeId || c.slug === course.collegeSlug);
    setIsApplied(isSaved);
  }, [stableCollegeId, course?.collegeSlug, isAuthenticated]);

  if (isLoading && !course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#06142c]">
        <div className="text-white text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-medium">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#06142c] text-white p-6">
        <div className="text-center max-w-md">
          <div className="text-6xl font-bold text-blue-500 mb-4">404</div>
          <h1 className="text-2xl font-bold mb-2">Course Not Found</h1>
          <p className="text-gray-400 mb-6">The course you are looking for does not exist or has been moved.</p>
          <Link href="/top-courses" className="inline-block bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
            Browse All Courses
          </Link>
        </div>
      </div>
    );
  }


  const handleApplyClick = () => {
    if (!isAuthenticated) {
      showToast("Please login first to apply/add to cart.", "error");
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (typeof window === "undefined") return;

    const collegeData = {
      id: stableCollegeId,
      slug: course.collegeSlug || "",
      name: course.collegeName || "Unknown College",
      description: course.description || "",
      location: "",
      city: "",
      state: "",
      country: "India",
      type: "Private",
      category: course.category,
      founded: 2000,
      students: course.students || 1000,
      internationalStudents: 0,
      courses: 1,
      rating: course.rating || 4.0,
      ranking: 100,
      reviews: course.reviews || 0,
      facilities: [],
      highlights: [],
      admissionRequirements: [],
      applicationDeadline: "",
      tuitionFee: { domestic: `${course.price}/year`, international: "" },
      image: course.image || "/placeholder.jpg",
      shortDescription: "",
      exams: [],
    };

    const saved = JSON.parse(localStorage.getItem("college_data") || "[]");
    const alreadyApplied = saved.some((c: any) => c.id === stableCollegeId);

    if (alreadyApplied) {
      const updated = saved.filter((c: any) => c.id !== stableCollegeId);
      localStorage.setItem("college_data", JSON.stringify(updated));
      if (context) {
        const newIds = context.draft.selectedColleges.filter((id) => id !== stableCollegeId);
        context.selectColleges(newIds);
      }
      setIsApplied(false);
      showToast(`${course.collegeName} removed from application cart`, "success");
    } else {
      const updated = [...saved, collegeData];
      localStorage.setItem("college_data", JSON.stringify(updated));
      if (context) {
        const newIds = [...context.draft.selectedColleges, stableCollegeId];
        context.selectColleges(newIds);
      }
      setIsApplied(true);
      showToast(`${course.title} (${course.collegeName}) added to cart. Apply to more colleges/courses before proceeding!`, "success");
    }
  };

  const displayImage = getCourseImage(course);

  const quickFacts = [
    ["Level", course.level],
    ["Category", course.category],
    ["Price", course.price === 0 ? "Free" : `₹${course.price.toLocaleString("en-IN")}`],
    ["Lessons", `${course.lessons} Modules`],
    ["Language", course.language],
    ["Certificate", course.certificate]
  ];

  const curriculumItems = course.curriculum || course.features || [
    "Introduction to the subject",
    "Core concepts and fundamentals",
    "Practical applications",
    "Projects and assignments",
    "Final assessment"
  ];

  return (
    <div className="cd-root">
      <style dangerouslySetInnerHTML={{ __html: cdStyles }} />

      {/* Breadcrumb row */}
      <div className="cd-breadcrumb">
        <div className="cd-breadcrumb-inner">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/top-courses">Courses</Link>
          <span>/</span>
          <span className="text-muted">{course.title}</span>
        </div>
      </div>

      {/* Hero Section */}
      <div className="cd-hero-section">
        <div className="cd-hero-inner">
          <div className="cd-hero-layout">
            {/* Left Info Column */}
            <div className="cd-hero-left">
              <div className="cd-hero-top-row">
                <div className="cd-college-logo">
                  {course.title.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h1 className="cd-hero-title">{course.title}</h1>
                  {course.collegeName && (
                    <div className="flex items-center text-muted-foreground text-sm font-semibold">
                      <Building2 className="h-4.5 w-4.5 mr-1 text-slate-400" />
                      <span>{course.collegeName}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="cd-rating-row">
                <div className="cd-rating-badge">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span>{course.rating.toFixed(1)}</span>
                </div>
                <span className="cd-review-link">({(course.reviews ?? 12).toLocaleString()} Reviews)</span>
              </div>

              <p className="cd-about-hero">{course.shortDescription}</p>

              <div className="cd-hero-btns">
                <button className="cd-btn-brochure-hero flex items-center gap-1.5" onClick={() => showToast("Brochure download started!", "success")}>
                  <FileText className="w-4 h-4" /> Download Brochure
                </button>
                <button className="cd-btn-shortlist-hero flex items-center gap-1.5" onClick={handleApplyClick}>
                  {isApplied || isInContext ? (
                    <>
                      <CheckCircle className="w-4 h-4" /> Mapped In Cart
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" /> Apply Now
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Banner/Asset Column */}
            <div className="cd-hero-right">
              <div className="cd-main-img">
                <img
                  src={displayImage}
                  alt={course.title}
                  className="w-full h-full object-cover absolute inset-0"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.onerror = null;
                    target.src = "/graphic-era.jpeg";
                  }}
                />
                
                {/* Floating Badges */}
                <div className="cd-badge cd-badge-nirf">
                  <div className="badge-label">Duration</div>
                  <div className="badge-val">{course.duration}</div>
                </div>
                
                <div className="cd-badge cd-badge-est">
                  <div className="badge-label">Mode</div>
                  <div className="badge-val">{course.source === "api" ? "Regular" : "Online"}</div>
                </div>

                <div className="cd-badge cd-badge-pkg">
                  <div className="badge-label">Fees</div>
                  <div className="badge-val">{course.price === 0 ? "Free" : `₹${course.price.toLocaleString("en-IN")}`}</div>
                </div>

                <div className="cd-badge cd-badge-type">
                  <div className="badge-label">Enrolled</div>
                  <div className="badge-val">{course.students.toLocaleString()}</div>
                </div>
              </div>

              {/* Stats Bar */}
              <div className="cd-stats-bar">
                <div className="cd-stat-col">
                  <div className="cd-stat-val">{course.rating.toFixed(1)}</div>
                  <div className="cd-stat-lbl">RATING SCORE</div>
                </div>
                <div className="cd-stat-col">
                  <div className="cd-stat-val">{course.lessons}</div>
                  <div className="cd-stat-lbl">MODULES</div>
                </div>
                <div className="cd-stat-col">
                  <div className="cd-stat-val">{course.level}</div>
                  <div className="cd-stat-lbl">LEVEL</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="cd-main-wrap">
        {/* Left Column: Details */}
        <div className="cd-left-col">
          {/* Course Overview */}
          <div className="cd-card">
            <div className="cd-card-head">
              <h2>📖 Course Overview</h2>
            </div>
            <div className="cd-card-body">
              <p className="text-slate-700 leading-relaxed whitespace-pre-line text-[13.5px]">
                {course.description}
              </p>
            </div>
          </div>

          {/* What you'll learn */}
          {(course.objectives || course.whatYouLearn) && (
            <div className="cd-card">
              <div className="cd-card-head">
                <h2>🎯 What You'll Learn</h2>
              </div>
              <div className="cd-card-body">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(course.objectives || course.whatYouLearn || []).map((item: any, index: number) => (
                    <div key={index} className="flex gap-3 items-start group">
                      <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <CheckCircle className="h-4 w-4" />
                      </div>
                      <p className="text-[13px] font-medium text-slate-700 leading-snug">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Course Curriculum */}
          <div className="cd-card">
            <div className="cd-card-head">
              <h2>📋 Course Curriculum</h2>
            </div>
            <div className="cd-card-body">
              <div className="space-y-1">
                {(curriculumItems as any[]).map((item: any, index: number) => (
                  <div key={index} className="cd-curr-item group">
                    <div className="cd-curr-num">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                    <div className="flex-1">
                      <p className="cd-curr-text group-hover:text-primary transition-colors">{item}</p>
                    </div>
                    <PlayCircle className="h-4.5 w-4.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Affiliated College */}
          <div className="cd-card">
            <div className="cd-card-head">
              <h2>🎓 Academic Partner / College Details</h2>
            </div>
            <div className="cd-card-body">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                <div className="h-20 w-20 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0 relative">
                  <Image 
                    src={course.instructor.image} 
                    alt={course.instructor.name} 
                    fill 
                    className="object-cover p-2" 
                  />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-[16px] font-bold text-foreground mb-1.5 flex items-center justify-center sm:justify-start gap-1.5">
                    <Building2 className="h-4.5 w-4.5 text-primary" />
                    {course.instructor.name}
                  </h3>
                  <p className="text-[11px] text-muted-foreground font-semibold mb-3 uppercase tracking-wider">
                    Official Academic Partner
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-4 text-xs text-muted-foreground font-medium">
                    <span className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                      {course.rating.toFixed(1)} Rating
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-primary" />
                      {course.students.toLocaleString()} Students
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Available at Following Colleges */}
          {offeringColleges && offeringColleges.length > 0 && (
            <div className="cd-card">
              <div className="cd-card-head">
                <h2>🏢 Available at Following Colleges</h2>
              </div>
              <div className="cd-card-body p-0">
                <div className="divide-y divide-slate-100">
                  {offeringColleges.map((col: any, index: number) => (
                    <div key={index} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm flex-shrink-0">
                          {col.collegeName ? col.collegeName.slice(0, 2).toUpperCase() : "CL"}
                        </div>
                        <div>
                          <Link href={`/colleges/${col.collegeSlug}`} className="font-bold text-primary hover:underline text-[14px]">
                            {col.collegeName}
                          </Link>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                              {col.rating ? col.rating.toFixed(1) : "4.0"}
                            </span>
                            <span>•</span>
                            <span>Duration: {col.duration || "N/A"}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="text-right">
                          <div className="text-[10px] text-muted-foreground uppercase font-semibold">Course Fee</div>
                          <div className="text-[13px] font-bold text-emerald-600">
                            {col.price === 0 ? "Free" : `₹${col.price.toLocaleString("en-IN")}`}
                          </div>
                        </div>
                        <Link href={`/colleges/${col.collegeSlug}`}>
                          <button className="cd-tc-btn">
                            View College
                          </button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Widgets */}
        <div className="cd-right-col">
          {/* Brochure Widget */}
          <div className="cd-broch-widget">
            <div className="cd-broch-title">⬇ Brochure Details</div>
            <div className="cd-broch-sub">Download official course brochure containing details of fees, syllabus and duration</div>
            <button className="cd-broch-dl-btn" onClick={() => showToast("Brochure download started!", "success")}>Download Brochure</button>
          </div>

          {/* Expert Widget */}
          <div className="cd-expert-widget">
            <div className="cd-expert-img">🎓</div>
            <div className="cd-expert-title">Need Counseling?</div>
            <div className="cd-expert-sub">Speak to our expert advisors who will guide you to find the absolute best courses and careers.</div>
            <button className="cd-expert-btn" onClick={() => setIsApplyOpen(true)}>Talk to Advisor</button>
          </div>

          {/* Quick Facts */}
          <div className="cd-sb-card">
            <div className="cd-sb-head">
              <h3>⚡ Course Quick Facts</h3>
            </div>
            <div className="cd-sb-stats">
              {quickFacts.map(([label, val]) => (
                <div key={label} className="cd-sb-stat-row">
                  <span className="cd-sb-stat-label">{label}</span>
                  <span className="cd-sb-stat-val">{val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Related/Similar Courses */}
          {relatedCourses.length > 0 && (
            <div className="cd-sb-card">
              <div className="cd-sb-head" style={{ background: "#1a1a2e" }}>
                <h3>📚 Related Premium Courses</h3>
              </div>
              <div className="cd-sb-stats">
                {relatedCourses.map((relatedCourse) => (
                  <div key={relatedCourse.id} className="cd-sb-stat-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
                    <Link href={`/top-courses/${relatedCourse.slug}`} className="text-primary hover:underline" style={{ fontSize: 12.5, fontWeight: 700 }}>
                      {relatedCourse.title}
                    </Link>
                    <span style={{ fontSize: 11, color: "#888" }}>
                      {relatedCourse.collegeName || "Premium Partner"} | {relatedCourse.level}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Bottom Action Bar */}
      <div className="cd-bottom-bar">
        <div className="cd-bottom-inner">
          <button
            onClick={() => showToast("Advisors have been notified! You will receive a call shortly.", "success")}
            className="cd-bottom-btn-outline"
          >
            Request Call
          </button>
          <button
            onClick={() => setIsApplyOpen(true)}
            className="cd-bottom-btn-fill"
          >
            Apply Now
          </button>
        </div>
      </div>

      {/* Apply Modal */}
      <ApplyModal 
        isOpen={isApplyOpen} 
        onClose={() => setIsApplyOpen(false)} 
        type="course" 
        courseName={course.title}
        collegeName={course.collegeName}
      />
    </div>
  );
}
