import { cn } from "@/lib/utils";
import { ElementType } from "react";

interface StatCardProps {
  icon: ElementType;
  value: string;
  label: string;
  iconBg?: string;
  className?: string;
}

/**
 * StatCard — metric display card with icon, big number, label.
 * Used in about page, home stats section, college detail stats.
 */
export function StatCard({ icon: Icon, value, label, iconBg = "bg-primary-50", className }: StatCardProps) {
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-2xl bg-background border border-border p-6 text-center shadow-soft", className)}>
      <div className={cn("flex items-center justify-center w-14 h-14 rounded-2xl", iconBg)}>
        <Icon className="w-7 h-7 text-primary" />
      </div>
      <div>
        <p className="text-3xl font-bold text-foreground">{value}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
