import Link from "next/link";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
  className?: string;
}

export function SectionHeader({ title, subtitle, buttonText, buttonLink, className }: SectionHeaderProps) {
  return (
    <div className={cn("flex flex-col sm:flex-row sm:items-end justify-between gap-4", className)}>
      <div>
        {subtitle && (
          <span className="mb-2 inline-block rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
            {subtitle}
          </span>
        )}
        <h2 className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
      </div>
      {buttonText && buttonLink && (
        <Link href={buttonLink} className="inline-flex">
          <span className="group inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:border-primary hover:bg-primary hover:text-white">
            {buttonText}
            <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </Link>
      )}
    </div>
  );
}
