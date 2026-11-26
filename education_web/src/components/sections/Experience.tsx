"use client";

import { useState } from "react";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";
import { ChevronDown, CheckCircle2 } from "lucide-react";

const ACCORDION_ITEMS = [
  {
    id: 1,
    title: "Learn at your own pace",
    content: "Access courses anytime, anywhere. No deadlines or time constraints - learn on your schedule.",
    open: true,
  },
  {
    id: 2,
    title: "Learn from industry professionals",
    content: "Our courses are taught by verified experts with years of real-world experience.",
  },
  {
    id: 3,
    title: "Share knowledge & collaborate",
    content: "Connect with learners worldwide, share insights, and grow together.",
  },
  {
    id: 4,
    title: "Join a global community",
    content: "Become part of a worldwide network of learners and educators.",
  },
];

export function Experience() {
  const [openItem, setOpenItem] = useState(1);

  return (
    <section className="bg-secondary py-12 md:py-16">
      <div className="container mx-auto px-6">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading title="State of the art e-Learning Experience" alignment="left" className="mb-6 md:mb-8" />

            <div className="space-y-3">
              {ACCORDION_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-border bg-background"
                >
                  <button
                    onClick={() => setOpenItem(openItem === item.id ? 0 : item.id)}
                    className="flex w-full items-center justify-between p-4 md:p-5 text-left"
                  >
                    <span className={cn(
                      "font-semibold transition-colors text-base md:text-lg",
                      openItem === item.id ? "text-accent" : "text-foreground"
                    )}>
                      {item.title}
                    </span>
                    <ChevronDown className={cn(
                      "h-5 w-5 text-muted-foreground transition-transform",
                      openItem === item.id && "rotate-180"
                    )} />
                  </button>
                  <div className={cn(
                    "overflow-hidden transition-all duration-300",
                    openItem === item.id ? "max-h-40" : "max-h-0"
                  )}>
                    <p className="px-5 pb-5 text-sm text-muted-foreground">
                      {item.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-secondary">
              <Image
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=450&fit=crop"
                alt="Student learning"
                fill
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -left-4 md:-bottom-6 md:-left-6 rounded-xl bg-background p-4 shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-xl bg-accent-light">
                  <CheckCircle2 className="h-5 w-5 md:h-6 md:w-6 text-accent" />
                </div>
                <div>
                  <p className="text-base md:text-lg font-bold text-foreground">Certified</p>
                  <p className="text-xs md:text-sm text-muted-foreground">Courses & Skills</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
