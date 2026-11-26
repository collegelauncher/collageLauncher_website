"use client";

import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  iconColor?: string;
  iconBg?: string;
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
  iconColor = "text-accent",
  iconBg = "bg-accent-light",
}: FeatureCardProps) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-border bg-background p-5 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${iconBg}`}>
        <Icon className={`h-6 w-6 ${iconColor}`} />
      </div>
      <div>
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
