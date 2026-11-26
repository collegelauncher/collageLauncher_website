import { Star, GitCompare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { College } from "@/types";

import { Check } from "lucide-react";
import { useCollegeCompare } from "@/features/colleges/components/CollegeCompare";

interface CollegeCardCompactProps {
  college: College;
  href?: string;
  onClick?: () => void;
  isDimmed?: boolean;
  variant?: "compact" | "large" | "card";
}

export function CollegeCardCompact({ college, href, onClick, isDimmed = false, variant = "compact" }: CollegeCardCompactProps) {
  const { toggleCollege, isSelected: isCompareSelected } = useCollegeCompare();
  const isLarge = variant === "large" || variant === "card";

  const isComparedState = isCompareSelected(college.id);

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
      country: "India",
      type: college.type,
      category: college.category,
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
      shortName: college.shortName,
      displayedCourses: college.displayedCourses,
    } as College);
  };


  const card = (
    <div
      className={`college-card flex-shrink-0 cursor-pointer ${isDimmed ? "opacity-70" : ""} ${isLarge ? "rounded-xl shadow-md hover:shadow-lg transition-shadow" : ""} ${variant === "card" ? "w-full" : ""}`}
      style={{
        width: variant === "card" ? "100%" : isLarge ? "240px" : "155px",
      }}
      onClick={onClick}
    >
      <div className={`relative overflow-hidden ${isLarge ? "rounded-t-md" : ""}`} style={{ height: isLarge ? "140px" : "85px" }}>
        <Image
          src={college.image}
          alt={college.name}
          fill
          className="object-cover"
        />
        {/* Compare Button */}
        <button
          onClick={handleCompareClick}
          className={`absolute top-1.5 right-1.5 z-10 flex items-center justify-center rounded-full bg-background/90 shadow-sm transition-all hover:scale-110 ${isComparedState
              ? "bg-primary-500 text-white shadow-blue-500/30"
              : "text-muted-foreground hover:bg-background hover:shadow-lg hover:text-primary-500"
            }`}
          style={{ width: isLarge ? "28px" : "24px", height: isLarge ? "28px" : "24px" }}
          aria-label={isComparedState ? "Remove from compare" : "Add to compare"}
        >
          {isComparedState ? (
            <Check className="h-3 w-3" style={{ width: isLarge ? "14px" : "12px", height: isLarge ? "14px" : "12px" }} />
          ) : (
            <GitCompare className="h-3 w-3" style={{ width: isLarge ? "14px" : "12px", height: isLarge ? "14px" : "12px" }} />
          )}
        </button>
        <div className="absolute bottom-2 left-2 bg-background rounded-full p-1 shadow" style={{ width: isLarge ? "32px" : "28px", height: isLarge ? "32px" : "28px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="text-primary font-extrabold" style={{ fontSize: college.shortName && college.shortName.length > 3 ? (isLarge ? "10px" : "8px") : (isLarge ? "11px" : "9px") }}>
            {college.shortName || college.name.substring(0, 3).toUpperCase()}
          </span>
        </div>
      </div>
      <div className={`${isLarge ? "p-4" : "p-2"}`}>
        <p className={`${isLarge ? "text-base" : "text-xs"} font-semibold text-foreground truncate`}>{college.name}</p>
        <p className={`${isLarge ? "text-sm" : "text-xs"} text-muted-foreground truncate`}>{college.location}</p>
        {college.displayedCourses && college.displayedCourses.length > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <span className="text-accent text-xs font-semibold">{college.displayedCourses[0]}</span>
            {college.displayedCourses[1] && (
              <>
                <span className="text-muted-foreground text-xs">|</span>
                <span className="text-accent text-xs font-semibold">{college.displayedCourses[1]}</span>
              </>
            )}
          </div>
        )}
        <div className={`flex items-center gap-0.5 ${isLarge ? "mt-2" : "mt-1.5"}`}>
          <Star className="star" size={isLarge ? 14 : 10} fill="#f59e0b" />
          <span className={`${isLarge ? "text-sm" : "text-xs"} text-muted-foreground font-semibold`}>{college.rating.toFixed(1)}</span>
          <span className={`${isLarge ? "text-sm" : "text-xs"} text-muted-foreground`}>({(college.reviews || 0).toLocaleString()} reviews)</span>
        </div>
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{card}</Link>;
  }

  return card;
}
