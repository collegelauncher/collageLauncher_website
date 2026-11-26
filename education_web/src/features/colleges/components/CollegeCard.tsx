"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { MapPin, Users, BookOpen, Star, GraduationCap, GitCompare } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { College } from "@/types";

import { Check } from "lucide-react";
import { useCollegeCompare } from "@/features/colleges/components/CollegeCompare";
import { useState } from "react";

interface CollegeCardProps {
  college: College;
  variant?: 'default' | 'compact' | 'horizontal';
}

export function CollegeCard({ college, variant = 'default' }: CollegeCardProps) {
  const router = useRouter();
  const { toggleCollege, isSelected: isCompareSelected } = useCollegeCompare();
  const [isCompared, setIsCompared] = useState(false);

  const isComparedState = isCompared || isCompareSelected(college.id);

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
      city: college.city || "",
      state: college.state || "",
      country: college.country || "India",
      type: college.type,
      category: college.type === "Public" ? "Government" : "Private",
      founded: 1900,
      students: college.students,
      internationalStudents: 0,
      courses: college.courses,
      rating: college.rating,
      ranking: college.ranking || 0,
      reviews: 0,
      facilities: [],
      highlights: [],
      admissionRequirements: [],
      applicationDeadline: "",
      tuitionFee: { domestic: "", international: "" },
      image: college.image,
      exams: [],
    } as any);
  };

  const linkHref = college.country && college.country.toLowerCase() !== "india" && college.country.toLowerCase() !== "in"
    ? `/go-abroad/${college.slug}`
    : `/colleges/${college.slug}`;

  if (variant === 'compact') {
    return (
      <Link href={linkHref}>
        <Card className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background transition-all hover:border-primary/30 hover:shadow-lg relative">
          {/* Compare Button */}
          <button
            onClick={handleCompareClick}
            className={`absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-background/95 shadow-md transition-all hover:scale-110 ${isComparedState
                ? "bg-primary-500 text-white shadow-blue-500/30"
                : "text-muted-foreground hover:bg-background hover:shadow-lg hover:text-primary-500"
              }`}
            aria-label={isComparedState ? "Remove from compare" : "Add to compare"}
          >
            {isComparedState ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <GitCompare className="h-3.5 w-3.5" />
            )}
          </button>

          <div className="relative h-32 w-full shrink-0 overflow-hidden">
            <Image
              src={college.image}
              alt={college.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute right-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold text-foreground flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              {college.rating}
            </div>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <h3 className="mb-1 text-sm font-semibold text-foreground line-clamp-1">{college.name}</h3>
            <p className="mb-2 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" /> {college.city}
            </p>
            <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3" /> {college.students.toLocaleString()}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-3 w-3" /> {college.courses}
              </span>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  if (variant === 'horizontal') {
    return (
      <Link href={linkHref}>
        <div className="group flex gap-4 rounded-xl border border-border bg-background p-4 transition-all hover:border-primary/30 hover:shadow-lg relative">
          {/* Compare Button */}
          <button
            onClick={handleCompareClick}
            className={`absolute top-3 right-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-background/95 shadow-md transition-all hover:scale-110 ${isComparedState
                ? "bg-primary-500 text-white shadow-blue-500/30"
                : "text-muted-foreground hover:bg-background hover:shadow-lg hover:text-primary-500"
              }`}
            aria-label={isComparedState ? "Remove from compare" : "Add to compare"}
          >
            {isComparedState ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <GitCompare className="h-3.5 w-3.5" />
            )}
          </button>

          <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-lg">
            <Image src={college.image} alt={college.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground text-sm mb-1 line-clamp-1">{college.name}</h3>
            <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {college.location}
            </p>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-yellow-600">
                <Star className="h-3.5 w-3.5 fill-yellow-400" /> {college.rating}
              </span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">{college.type}</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // Default large card
  return (
    <Link href={linkHref}>
      <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border-0 bg-background shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl relative">
        {/* Compare Button */}
        <button
          onClick={handleCompareClick}
          className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-background/95 shadow-md transition-all hover:scale-110 ${isComparedState
              ? "bg-primary-500 text-white shadow-blue-500/30"
              : "text-muted-foreground hover:bg-background hover:shadow-lg hover:text-primary-500"
            }`}
          aria-label={isComparedState ? "Remove from compare" : "Add to compare"}
        >
          {isComparedState ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <GitCompare className="h-4 w-4" />
          )}
        </button>

        <div className="relative h-48 w-full shrink-0 overflow-hidden">
          <Image
            src={college.image}
            alt={college.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <div className="absolute left-3 top-3">
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white shadow-lg">
              {college.type}
            </span>
          </div>

          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-sm px-2.5 py-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-sm font-semibold text-white">{college.rating}</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div>
            <CardTitle className="line-clamp-2 text-lg font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
              {college.name}
            </CardTitle>

            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="truncate">{college.location}</span>
            </p>
          </div>

          <div className="mt-auto pt-4">
            <div className="my-4 border-t border-border" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 shrink-0" />
                  <span>{college.courses} Courses</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 shrink-0" />
                  <span>{college.students.toLocaleString()}</span>
                </div>
              </div>

              <Button variant="outline" size="sm" className="rounded-full">
                View Details
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
