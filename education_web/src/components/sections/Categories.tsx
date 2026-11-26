import { SectionHeading } from "@/components/ui/SectionHeading";

const CATEGORIES = [
  "Business",
  "Design",
  "Development",
  "Health",
  "IT",
  "Marketing",
  "Photography",
  "Music",
];

export function Categories() {
  return (
    <section className="bg-secondary py-12 md:py-16">
      <div className="container mx-auto px-6">
        <div className="flex flex-col items-start mb-8 md:mb-10">
          <SectionHeading
            title="Explore by Categories"
            alignment="left"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-3 md:gap-4 w-full">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              className="rounded-full border border-border bg-background px-5 py-2.5 md:px-6 md:py-3 text-sm md:text-base font-medium text-foreground transition-all hover:border-accent hover:bg-accent hover:text-white"
            >
              {category}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
