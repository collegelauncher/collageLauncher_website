"use client";
import React from "react";
import Image from "next/image";
import { Star, MapPin, Plus, ArrowRight, FileText, Check, GitCompare } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useState, useContext, useEffect } from "react";
import { ApplicationContext } from "@/context/ApplicationContext";
import { useToast } from "@/components/ui/Toast";
import { College } from "@/types";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

import { useCollegeCompare } from "@/features/colleges/components/CollegeCompare";
import { getCampusFallbackImage, getCollegeBannerImage } from "@/utils/collegeImage";

interface CollegeCardExtendedProps {
  college: College;
  viewMode?: "grid" | "list";
}

export default function CollegeCardExtended({ college, viewMode = "grid" }: CollegeCardExtendedProps) {
  const isList = viewMode === "list";
  const context = useContext(ApplicationContext);
  const { showToast } = useToast();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { toggleCollege, isSelected: isCompareSelected } = useCollegeCompare();

  const isInContext = isAuthenticated && context && context.draft.selectedColleges.includes(college.id);
  const [isApplied, setIsApplied] = useState(false);
  const isCompared = isCompareSelected(college.id);

  const bannerImage = getCollegeBannerImage(college);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsApplied(false);
      return;
    }
    if (typeof window === "undefined") return;
    const savedStr = window.localStorage.getItem("college_data");
    const saved = savedStr ? JSON.parse(savedStr) : [];
    const isSaved = saved.some((c: any) => c.id === college.id);
    setIsApplied(isSaved);
  }, [college.id, isAuthenticated]);

  const handleApplyClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      showToast("Please login first to apply/add to cart.", "error");
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (typeof window === "undefined") return;

    const collegeData: College = {
      id: college.id,
      slug: college.slug,
      name: college.name,
      description: "",
      location: college.location,
      city: college.city,
      state: college.state,
      country: "India",
      type: college.type,
      category: college.category,
      founded: 1900,
      students: college.students,
      internationalStudents: 0,
      courses: college.courses,
      rating: college.rating,
      ranking: college.ranking,
      reviews: college.reviews,
      facilities: [],
      highlights: college.highlights,
      admissionRequirements: [],
      applicationDeadline: "",
      tuitionFee: college.tuitionFee,
      image: college.image,
      shortDescription: "",
      exams: college.exams,
    };

    const saved = JSON.parse(localStorage.getItem("college_data") || "[]");
    const alreadyApplied = saved.some((c: any) => c.id === college.id);

    if (alreadyApplied) {
      const updated = saved.filter((c: any) => c.id !== college.id);
      localStorage.setItem("college_data", JSON.stringify(updated));
      if (context) {
        const newIds = context.draft.selectedColleges.filter((id) => id !== college.id);
        context.selectColleges(newIds);
      }
      setIsApplied(false);
      showToast(`{college.name} removed from application cart`, "success");
    } else {
      const updated = [...saved, collegeData];
      localStorage.setItem("college_data", JSON.stringify(updated));
      if (context) {
        const newIds = [...context.draft.selectedColleges, college.id];
        context.selectColleges(newIds);
      }
      setIsApplied(true);
      showToast(`{college.name} added to application cart. Apply to more colleges before proceeding!`, "success");
    }
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCollege({
      id: college.id,
      slug: college.slug,
      name: college.name,
      description: "",
      shortDescription: "",
      location: college.location,
      city: college.city,
      state: college.state,
      country: "India",
      type: college.type,
      category: college.category,
      founded: 1900,
      students: college.students,
      internationalStudents: 0,
      courses: college.courses,
      rating: college.rating,
      ranking: college.ranking,
      reviews: college.reviews,
      facilities: [],
      highlights: college.highlights,
      admissionRequirements: [],
      applicationDeadline: "",
      tuitionFee: college.tuitionFee,
      image: college.image,
      exams: college.exams,
    } as College);
  };

  return (
    <div className={`bg-background rounded-2xl shadow-sm border border-border overflow-hidden hover:shadow-md transition-all duration-300 ${isList ? 'flex flex-col md:flex-row' : 'flex flex-col h-full'}`}>
      {/* Image Section */}
      <div className={`relative ${isList ? 'md:w-72 flex-shrink-0' : 'w-full'}`}>
        <img
          src={bannerImage}
          alt={college.name}
          loading="lazy"
          className={`w-full ${isList ? 'h-full' : 'h-48'} object-cover`}
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = "/graphic-era.jpeg";
          }}
        />
        <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-sm text-primary px-3 py-1 rounded-full text-xs font-bold shadow-sm">
          #{college.ranking} NIRF
        </div>
        <div className={`absolute top-4 right-4 ${college.type === 'Public' ? 'bg-primary' : 'bg-accent'} text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider`}>
          {college.type}
        </div>
        {/* Compare Button */}
        <button
          onClick={handleCompareClick}
          className={`absolute bottom-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-background/95 shadow-lg transition-all hover:scale-110 ${isCompared
            ? "bg-primary-500 text-white shadow-blue-500/30"
            : "text-muted-foreground hover:bg-background hover:shadow-lg hover:text-primary-500"
            }`}
          aria-label={isCompared ? "Remove from compare" : "Add to compare"}
        >
          {isCompared ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <GitCompare className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-5 flex flex-col">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-lg bg-white border border-border/80 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0 overflow-hidden shadow-xs">
                {college.logo ? (
                  <img
                    src={college.logo}
                    alt={college.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      target.style.display = "none";
                    }}
                  />
                ) : (
                  college.name.slice(0, 2).toUpperCase()
                )}
              </div>
              <div>
                <Link href={`/colleges/${college.slug}`} className="hover:text-primary transition-colors cursor-pointer"><h3 className="font-bold text-foreground line-clamp-1 hover:underline text-base">{college.name}</h3></Link>
                <div className="flex items-center text-muted-foreground text-xs mt-0.5">
                  <MapPin className="w-3 h-3 mr-1" />
                  <span>{college.city}, {college.state}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center text-yellow-500">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${i < Math.round(college.rating) ? "fill-current" : "text-border"}`}
              />
            ))}
          </div>
          <span className="text-sm font-bold text-foreground">{college.rating}</span>
          <span className="text-xs text-muted-foreground">({(college.reviews ?? 0).toLocaleString()} reviews)</span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 py-3 border-y border-border mb-4">
          <div className="text-center">
            <div className="text-xs font-bold text-foreground">{college.courses}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-tight">Courses</div>
          </div>
          <div className="text-center border-x border-border px-2">
            <div className="text-xs font-bold text-foreground">{college.students > 999 ? (college.students / 1000).toFixed(1) + 'K' : college.students}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-tight">Students</div>
          </div>
          <div className="text-center">
            <div className="text-xs font-bold text-foreground">{college.tuitionFee.domestic.split('/')[0]}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-tight">Min Fees</div>
          </div>
        </div>

        {/* Highlights/Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          <span className="px-2 py-1 bg-secondary text-muted-foreground rounded text-[10px] font-medium">
            {college.category}
          </span>
          {college.highlights.slice(0, 2).map((tag, idx) => (
            <span key={idx} className="px-2 py-1 bg-primary/5 text-primary rounded text-[10px] font-medium">
              {tag}
            </span>
          ))}
        </div>

        {/* Exams Accepted */}
        {college.exams && college.exams.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {college.exams.slice(0, 3).map((exam, idx) => (
              <span key={idx} className="px-2 py-1 bg-amber-50 text-amber-700 border border-amber-100 rounded text-[10px] font-medium">
                {exam}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-auto">
          <button
            onClick={handleApplyClick}
            className={`w-full sm:flex-1 text-sm font-semibold h-9 rounded-lg flex items-center justify-center gap-1.5 transition-all ${isApplied || isInContext
              ? "bg-secondary text-foreground hover:bg-border border border-border"
              : "bg-primary text-white hover:bg-primary/90 shadow-sm hover:shadow"
              }`}
          >
            {isApplied || isInContext ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Applied
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                Apply to Colleges
              </>
            )}
          </button>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 sm:flex-initial text-xs gap-1 h-9 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                const url = (college as any)?.brochureUrl || '/sample_brochure.pdf';
                const link = document.createElement('a');
                link.href = url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.download = `${college.name.replace(/[^a-zA-Z0-9]/g, '_')}_Brochure.pdf`;
                document.body.appendChild(link);
                link.click();
                link.remove();
              }}
            >
              <FileText className="w-3.5 h-3.5" /> Download Brochure
            </Button>

          </div>
        </div>
        <br />
        <div className="flex item-center justify-center">

          <Link href={`/colleges/${college.slug}`} className="flex-1 sm:flex-initial">
            <Button size="sm" className="w-full sm:w-auto text-xs gap-1 h-9">
              View Details <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
