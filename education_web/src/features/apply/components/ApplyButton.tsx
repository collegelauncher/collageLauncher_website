"use client";

import { useContext } from "react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Plus, Check } from "lucide-react";
import { ApplicationContext } from "@/context/ApplicationContext";
import { College } from "@/types";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface ApplyButtonProps {
  college: College;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "outline" | "white-outline";
  className?: string;
}

export function ApplyButton({ college, size = "md", variant = "primary", className = "" }: ApplyButtonProps) {
  const { showToast } = useToast();
  const context = useContext(ApplicationContext);
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  if (!context) {
    return null;
  }

  const { draft, selectColleges } = context;
  const isSelected = isAuthenticated && draft.selectedColleges.includes(college.id);

  const handleApply = () => {
    if (!isAuthenticated) {
      showToast("Please login first to apply/add to cart.", "error");
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

        // Add college to selection
    if (!isSelected) {
      selectColleges([...draft.selectedColleges, college.id]);
      if (typeof window !== "undefined") {
        const savedColleges = JSON.parse(localStorage.getItem("college_data") || "[]");
        localStorage.setItem("college_data", JSON.stringify([...savedColleges, college]));
      }
    }
    
    // Redirect to checkout automatically
    router.push('/application/checkout');

    showToast(
      isSelected
        ? `${college.name} removed from application cart`
        : `${college.name} added to application cart. Apply to more colleges before proceeding!`,
      "success"
    );
  };

  const sizeClasses = {
    sm: "h-9 px-3 text-xs gap-1.5",
    md: "h-10 px-4 text-sm gap-2",
    lg: "h-12 px-6 text-base gap-2",
  }[size];

  // Determine button variants and class names dynamically
  let btnVariant: any = variant;
  let customClasses = "";

  if (variant === "white-outline") {
    if (isSelected) {
      btnVariant = "accent";
      customClasses = "bg-accent border-accent text-white hover:bg-accent-hover hover:border-accent-hover shadow-soft";
    } else {
      btnVariant = "ghost";
      customClasses = "border-2 border-white text-white bg-transparent hover:bg-white hover:text-slate-900 hover:border-white";
    }
  } else {
    btnVariant = isSelected ? (variant === "outline" ? "primary" : "outline") : variant;
    customClasses = isSelected
      ? variant === "outline"
        ? "bg-primary text-white border-primary hover:bg-primary/90"
        : "bg-background text-primary border-primary hover:bg-secondary"
      : "";
  }

  return (
    <Button
      onClick={handleApply}
      variant={btnVariant}
      size={size}
      className={`${sizeClasses} ${customClasses} ${className} flex items-center justify-center transition-all duration-200`}
    >
      {isSelected ? (
        <>
          <Check className="h-4 w-4" />
          Applied
        </>
      ) : (
        <>
          <Plus className="h-4 w-4" />
          Apply to College
        </>
      )}
    </Button>
  );
}




