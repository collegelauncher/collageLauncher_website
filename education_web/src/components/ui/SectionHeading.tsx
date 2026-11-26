import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  alignment?: "left" | "center";
  className?: string;
}

export function SectionHeading({ title, subtitle, alignment = "center", className }: SectionHeadingProps) {
  return (
    <div className={cn("mb-12", alignment === "center" && "text-center", className)}>
      {subtitle && (
        <span className="mb-3 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
          {subtitle}
        </span>
      )}
      <h2 className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
    </div>
  );
}
