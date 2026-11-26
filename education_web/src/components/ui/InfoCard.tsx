import { cn } from "@/lib/utils";
import { ElementType } from "react";

interface InfoCardProps {
  icon: ElementType;
  label: string;
  value: string;
  iconBg?: string;
  className?: string;
  href?: string;
}

/**
 * InfoCard — icon chip + label/value.
 * Used in contact page, about stats, college highlights.
 */
export function InfoCard({ icon: Icon, label, value, iconBg = "bg-primary", className, href }: InfoCardProps) {
  const CardWrapper = href ? "a" : "div";
  return (
    <CardWrapper
      href={href}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      className={cn(
        "flex items-center gap-4 rounded-2xl border border-border bg-background p-5 shadow-soft hover:shadow-soft-lg transition-all",
        href && "hover:border-primary/50 cursor-pointer",
        className
      )}
    >
      <div className={cn("shrink-0 flex items-center justify-center w-12 h-12 rounded-xl text-white", iconBg)}>
        <Icon className="w-5 h-5" strokeWidth={2.2} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-semibold text-foreground text-sm leading-snug whitespace-nowrap truncate">{value}</p>

      </div>
    </CardWrapper>
  );
}
