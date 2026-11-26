"use client";

import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Course } from "@/types";

interface CourseCardProps {
  course: Course;
  href?: string;
  onClick?: () => void;
  isDimmed?: boolean;
  variant?: "compact" | "large" | "card";
}

export function CourseCard({ course, href, onClick, isDimmed = false, variant = "compact" }: CourseCardProps) {
  const isLarge = variant === "large" || variant === "card";

  const card = (
    <div
      className={`course-card flex-shrink-0 cursor-pointer ${isDimmed ? "opacity-70" : ""} ${isLarge ? "rounded-xl shadow-md hover:shadow-lg transition-shadow" : ""} ${variant === "card" ? "w-full" : ""}`}
      style={{
        width: variant === "card" ? "100%" : isLarge ? "240px" : "155px",
      }}
      onClick={onClick}
    >
      <div className={`relative overflow-hidden ${isLarge ? "rounded-t-md" : ""}`} style={{ height: isLarge ? "140px" : "85px" }}>
        <img
          src={course.image || "/graphic-era.jpeg"}
          alt={course.title}
          loading="lazy"
          className="w-full h-full object-cover absolute inset-0"
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = "/graphic-era.jpeg";
          }}
        />
        <div className="absolute bottom-2 left-2 bg-background rounded-full p-1 shadow" style={{ width: isLarge ? "32px" : "28px", height: isLarge ? "32px" : "28px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="text-primary font-extrabold" style={{ fontSize: isLarge ? "10px" : "8px" }}>
            {course.title.substring(0, 3).toUpperCase()}
          </span>
        </div>
      </div>
      <div className={`${isLarge ? "p-4" : "p-2"}`}>
        <p className={`${isLarge ? "text-base" : "text-xs"} font-semibold text-foreground truncate`}>{course.title}</p>
        <p className={`${isLarge ? "text-sm" : "text-xs"} text-muted-foreground truncate`}>{course.instructor.name}</p>
        <div className={`flex items-center gap-0.5 ${isLarge ? "mt-2" : "mt-1.5"}`}>
          <Star className="star" size={isLarge ? 14 : 10} fill="#f59e0b" />
          <span className={`${isLarge ? "text-sm" : "text-xs"} text-muted-foreground font-semibold`}>{course.rating.toFixed(1)}</span>
          <span className={`${isLarge ? "text-sm" : "text-xs"} text-muted-foreground`}>({course.students.toLocaleString()} students)</span>
        </div>
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{card}</Link>;
  }

  return card;
}
