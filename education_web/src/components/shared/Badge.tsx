import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface BadgeProps {
  variant?:
    | "default"
    | "success"
    | "warning"
    | "danger"
    | "purple"
    | "orange";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
  dot?: boolean;
  className?: string;
}

export function Badge({
  variant = "default",
  size = "md",
  children,
  dot = false,
  className,
}: BadgeProps) {
  const variants = {
    default:
      "bg-primary-100 text-primary border border-primary-200 hover:bg-primary-200",
    success: "bg-green-100 text-green-600 border border-green-200 hover:bg-green-200",
    warning:
      "bg-yellow-100 text-yellow-600 border border-yellow-200 hover:bg-yellow-200",
    danger: "bg-red-100 text-red-600 border border-red-200 hover:bg-red-200",
    purple: "bg-purple-100 text-purple-600 border border-purple-200 hover:bg-purple-200",
    orange:
      "bg-accent-light text-accent-hover border border-accent-light hover:bg-accent-light",
  };

  const sizes = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full border transition-colors",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full flex-shrink-0",
            variant === "default" && "bg-primary-500",
            variant === "success" && "bg-green-500",
            variant === "warning" && "bg-yellow-500",
            variant === "danger" && "bg-red-500",
            variant === "purple" && "bg-purple-500",
            variant === "orange" && "bg-accent"
          )}
        />
      )}
      {children}
    </span>
  );
}
