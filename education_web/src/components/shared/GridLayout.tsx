import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GridLayoutProps {
  columns?: 1 | 2 | 3 | 4 | 6;
  gap?: "sm" | "md" | "lg";
  stretch?: boolean;
  children: ReactNode;
  className?: string;
}

export function GridLayout({
  columns = 3,
  gap = "md",
  stretch = false,
  children,
  className,
}: GridLayoutProps) {
  const gaps = {
    sm: "gap-4",
    md: "gap-6",
    lg: "gap-8",
  };

  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    6: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
  };

  return (
    <Container size={stretch ? "full" : "default"} className={className}>
      <div className={cn("grid", gridCols[columns], gaps[gap])}>{children}</div>
    </Container>
  );
}
