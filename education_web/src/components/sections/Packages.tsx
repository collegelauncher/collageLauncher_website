import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";

const PACKAGES = [
  {
    title: "Web Development Mastery",
    instructor: "By Rahul Sharma",
    courses: 12,
    oldPrice: "₹29,999",
    newPrice: "₹14,999",
    gradient: "from-blue-500 to-cyan-400",
  },
  {
    title: "Design Excellence Bundle",
    instructor: "By Ankit Gupta",
    courses: 8,
    oldPrice: "₹19,999",
    newPrice: "₹9,999",
    gradient: "from-purple-500 to-pink-400",
  },
  {
    title: "Data Science Pro Pack",
    instructor: "By Priya Patel",
    courses: 15,
    oldPrice: "₹39,999",
    newPrice: "₹19,999",
    gradient: "from-emerald-500 to-teal-400",
  },
];

export function Packages() {
  return (
    <section className="bg-background py-12 md:py-16">
      <div className="container mx-auto px-6">
        <div className="flex flex-col items-start mb-8 md:mb-12">
          <SectionHeading title="Explore top packages" alignment="left" />
        </div>

        <div className="grid gap-4 md:gap-6 lg:grid-cols-3 w-full">
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.title}
              className="group relative overflow-hidden rounded-xl"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${pkg.gradient} opacity-90`} />
              <div className="relative p-5 md:p-6 text-white">
                <h3 className="mb-1 md:mb-2 text-lg md:text-xl font-bold">{pkg.title}</h3>
                <p className="mb-4 md:mb-6 text-xs md:text-sm text-white/80">{pkg.instructor}</p>

                <div className="mb-4 md:mb-6 flex items-center gap-2">
                  <span className="text-2xl md:text-3xl font-bold">{pkg.newPrice}</span>
                  <span className="text-xs md:text-sm text-white/60 line-through">{pkg.oldPrice}</span>
                </div>

                <div className="mb-4 md:mb-6 flex items-center gap-2">
                  <span className="rounded-full bg-background/20 px-3 md:px-4 py-1 text-xs md:text-sm">
                    {pkg.courses} Courses Included
                  </span>
                </div>

                <Button variant="secondary" className="w-full bg-background text-foreground hover:bg-background/90 text-sm md:text-base">
                  Get Started
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
