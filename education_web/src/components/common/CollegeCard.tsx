"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, GraduationCap, Users, Star } from "lucide-react";
import { Card, CardTitle, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Plus, Check } from "lucide-react";
import { useState, useEffect, useContext } from "react";
import { ApplicationContext } from "@/context/ApplicationContext";
import { useToast } from "@/components/ui/Toast";
import { College } from "@/types";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface CollegeCardProps {
  slug: string;
  name: string;
  description?: string;
  location: string;
  type: string;
  courses?: number;
  students?: string;
  fees?: string;
  rating?: number;
  image: string;
  id?: number;
}

export function CollegeCard({
  slug,
  name,
  description,
  location,
  type,
  courses = 50,
  students = "10,000",
  fees = "$25,000",
  rating = 4.5,
  image,
  id,
}: CollegeCardProps) {
  const context = useContext(ApplicationContext);
  const { showToast } = useToast();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const isInContext = isAuthenticated && id && context && context.draft.selectedColleges.includes(id);
  const [isApplied, setIsApplied] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsApplied(false);
      return;
    }
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("college_data");
    const savedData = saved ? JSON.parse(saved) : [];
    const isSaved = id && savedData.some((c: any) => c.id === id);
    setIsApplied(isSaved);
  }, [id, isAuthenticated]);

  const handleApplyClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      showToast("Please login first to apply/add to cart.", "error");
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (!id) {
      showToast("College ID not available", "error");
      return;
    }

    if (typeof window === "undefined") return;

    const collegeData: College = {
      id, slug, name, description: description || "", location, type: (type === "Public" || type === "Private") ? type : "Public",
      city: location.split(",")[0] || "", state: location.split(",")[1]?.trim() || "",
      country: "India", category: type, founded: 1900, students: parseInt(students.replace(/[,\D]/g, "")) || 0,
      internationalStudents: 0, courses: courses || 0, rating, ranking: 0,
      reviews: 0, facilities: [], highlights: [], admissionRequirements: [],
      applicationDeadline: "", tuitionFee: { domestic: fees, international: fees },
      image, shortDescription: description || ""
    };

    const savedStr = window.localStorage.getItem("college_data");
    const saved = savedStr ? JSON.parse(savedStr) : [];
    const alreadyApplied = saved.some((c: any) => c.id === id);

    if (alreadyApplied) {
      const updated = saved.filter((c: any) => c.id !== id);
      window.localStorage.setItem("college_data", JSON.stringify(updated));
      if (context) {
        const newIds = context.draft.selectedColleges.filter((cId) => cId !== id);
        context.selectColleges(newIds);
      }
      setIsApplied(false);
      showToast(`${name} removed from application cart`, "success");
    } else {
      const updated = [...saved, collegeData];
      window.localStorage.setItem("college_data", JSON.stringify(updated));
      if (context) {
        const newIds = [...context.draft.selectedColleges, id];
        context.selectColleges(newIds);
      }
      setIsApplied(true);
      showToast(`${name} added to application cart. Apply to more colleges before proceeding!`, "success");
    }
  };

  return (
    <Link href={`/colleges/${slug}`}>
      <Card className="group flex h-[470px] flex-col overflow-hidden rounded-2xl border-0 bg-background shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
        <div className="relative h-52 w-full shrink-0 overflow-hidden">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <div className="absolute left-3 top-3">
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white shadow-lg">
              {type}
            </span>
          </div>

          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-sm px-2.5 py-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-sm font-semibold text-white">{rating}</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div>
            <CardTitle className="line-clamp-2 text-lg font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
              {name}
            </CardTitle>

            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="truncate">{location}</span>
            </p>
          </div>

          <div className="mt-auto pt-4">
            <div className="my-4 border-t border-border" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 shrink-0" />
                  <span>{courses}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 shrink-0" />
                  <span>{students}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleApplyClick}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold shadow-md transition-all ${
                    isApplied || isInContext
                      ? "bg-secondary text-foreground hover:bg-border border border-border"
                      : "bg-primary text-white hover:bg-primary/90 hover:shadow-lg"
                  } flex items-center gap-1.5`}
                >
                  {isApplied || isInContext ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Applied
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      Apply
                    </>
                  )}
                </button>
                <span className="rounded-full bg-secondary px-3 py-1.5 text-sm font-semibold text-muted-foreground">
                  {fees}/yr
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
