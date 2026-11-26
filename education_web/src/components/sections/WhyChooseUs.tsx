"use client";

import type { FeatureItem } from "@/features/home/types";
import { Button } from "@/components/ui/Button";

interface WhyChooseUsProps {
  features: FeatureItem[];
}

export function WhyChooseUs({ features }: WhyChooseUsProps) {
  return (
    <section className="bg-background py-12 border-b border-border">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Text content */}
          <div className="col-span-4">
            <p className="text-sm text-accent font-semibold uppercase tracking-wide mb-3">
              WHY CHOOSE US
            </p>
            <h2 className="text-3xl font-bold text-foreground leading-relaxed mb-4">
              Building a Strong Foundation<br />For a Brighter Tomorrow
            </h2>
            <p className="text-base text-muted-foreground leading-relaxed mb-6">
              We connect students with best-fit colleges through smart tools and trusted guidance.
            </p>
            <Button className="bg-accent text-white hover:bg-accent/90 px-5 py-2.5 rounded-md">
              Explore
            </Button>
          </div>

          {/* RIGHT: Feature cards */}
          <div className="col-span-8">
            <div className="grid grid-cols-2 gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={index}
                    className="flex items-start gap-4 p-6 bg-background rounded-xl shadow-sm border border-border"
                  >
                    <div className={`w-10 h-10 ${feature.bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <Icon size={20} className={feature.iconColor} />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-foreground mb-1.5">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
