import { cn } from "@/lib/utils";

export interface LoaderProps {
  size?: "sm" | "default" | "lg";
  className?: string;
}

const loaderSizes = {
  sm: "h-4 w-4 border-2",
  default: "h-8 w-8 border-2",
  lg: "h-12 w-12 border-3",
};

function Loader({ size = "default", className }: LoaderProps) {
  return (
    <div
      className={cn(
        "animate-spin rounded-full border-primary border-t-transparent",
        loaderSizes[size],
        className
      )}
    />
  );
}

export { Loader };
