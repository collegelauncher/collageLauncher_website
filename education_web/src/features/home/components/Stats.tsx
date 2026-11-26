import { Users, BookOpen, Heart, Award } from "lucide-react";

const STATS = [
  { icon: Users, value: "58.6K", label: "Students" },
  { icon: BookOpen, value: "38.6K", label: "Classes" },
  { icon: Heart, value: "98.9%", label: "Satisfaction" },
  { icon: Award, value: "236K", label: "Instructors" },
];

export function Stats() {
  return (
    <section className="border-y border-border bg-background py-12 md:py-16">
      <div className="container mx-auto px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="group rounded-xl bg-secondary p-6 text-center transition-all hover:bg-secondary"
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent-light text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                <stat.icon className="h-6 w-6" />
              </div>
              <p className="mb-1 text-2xl md:text-3xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
