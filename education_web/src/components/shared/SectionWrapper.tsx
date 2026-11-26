import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface SectionWrapperProps {
  background?: "white" | "slate-50" | "gradient-blue" | "gradient-dark";
  children: ReactNode;
  className?: string;
}

export function SectionWrapper({
  background = "white",
  children,
  className,
}: SectionWrapperProps) {
  const backgrounds = {
    white: "bg-background",
    "slate-50": "bg-secondary",
    "gradient-blue":
      "bg-gradient-to-b from-blue-50/50 via-white to-white relative overflow-hidden before:absolute before:inset-0 before:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.1),transparent)]",
    "gradient-dark":
      "bg-gradient-to-b from-slate-950 via-slate-900 to-black relative overflow-hidden before:absolute before:inset-0 before:bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,rgba(99,102,241,0.15),transparent)]",
  };

  return (
    <section
      className={cn(
        "py-16 md:py-20 w-full",
        backgrounds[background],
        className
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}
