import { SectionHeading } from "@/components/ui/SectionHeading";
import { Search, FileCheck, Headphones, Award, Layers, Shield } from "lucide-react";

const FEATURES = [
  {
    icon: Search,
    title: "Smart College Search",
    description: "Find colleges based on your preferences, budget, location, and career goals with our intelligent search.",
  },
  {
    icon: FileCheck,
    title: "Easy Application Process",
    description: "Apply to multiple colleges with a single application. Streamlined process with step-by-step guidance.",
  },
  {
    icon: Headphones,
    title: "Expert Counseling Support",
    description: "Get personalized guidance from education experts to make informed decisions about your future.",
  },
  {
    icon: Award,
    title: "Verified Colleges",
    description: "Access a curated list of verified colleges and universities with authentic ratings and reviews.",
  },
  {
    icon: Layers,
    title: "Multi-College Apply",
    description: "Apply to up to 5 colleges at once. Compare options and choose the best fit for your needs.",
  },
  {
    icon: Shield,
    title: "Secure Document Upload",
    description: "Upload and manage your documents securely. Your data is protected with enterprise-grade security.",
  },
];

export function Features() {
  return (
    <section className="bg-secondary py-12 md:py-16">
      <div className="container mx-auto px-6">
        <SectionHeading
          title="Why Choose Us"
          subtitle="Everything you need for your education journey"
          alignment="left"
          className="mb-8 md:mb-12"
        />
        <div className="grid grid-cols-1 gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="group cursor-pointer rounded-xl bg-background p-5 md:p-6 border border-border transition-all hover:border-primary/20 hover:shadow-md"
            >
              <div className="mb-4 md:mb-6 inline-flex h-11 w-11 md:h-12 md:w-12 items-center justify-center rounded-xl bg-primary-100 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                <feature.icon className="h-5 w-5 md:h-6 md:w-6" />
              </div>
              <h3 className="mb-1.5 md:mb-2 text-lg md:text-xl font-semibold text-foreground">{feature.title}</h3>
              <p className="text-sm md:text-base text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
