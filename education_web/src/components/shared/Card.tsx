import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface CardProps {
  variant?: "default" | "elevated" | "bordered" | "flat";
  padding?: "sm" | "md" | "lg";
  hover?: boolean;
  children: ReactNode;
  className?: string;
}

export function Card({
  variant = "default",
  padding = "md",
  hover = false,
  children,
  className,
}: CardProps) {
  const variants = {
    default:
      "bg-background border border-border shadow-soft shadow-slate-200/30",
    elevated:
      "bg-background border border-border shadow-soft-lg shadow-slate-200/40",
    bordered: "bg-background border border-border",
    flat: "bg-secondary",
  };

  const paddings = {
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <div
      className={cn(
        "rounded-2xl transition-all duration-300",
        variants[variant],
        paddings[padding],
        hover &&
          "hover:shadow-soft-lg hover:shadow-slate-200/50 hover:-translate-y-0.5 hover:border-border",
        className
      )}
    >
      {children}
    </div>
  );
}
