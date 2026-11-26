import {
  Newspaper,
  University,
  FileText,
  BookOpen,
  Briefcase,
  Clock,
  Star,
  Grid,
  ChevronRight,
  Trophy
} from "lucide-react";
import Link from "next/link";
import AdsBanner from "@/components/common/AdsBanner";

const CATEGORIES = [
  { label: "Articles", icon: Newspaper, color: "bg-accent", bgLight: "bg-accent-light", iconColor: "text-white", path: "/blog" },
  { label: "Colleges", icon: University, color: "bg-primary-500", bgLight: "bg-primary-50", iconColor: "text-white", path: "/colleges" },
  { label: "Exams", icon: FileText, color: "bg-green-500", bgLight: "bg-green-50", iconColor: "text-white", path: "/entrance-exams" },
  { label: "College Updates", icon: BookOpen, color: "bg-yellow-500", bgLight: "bg-yellow-50", iconColor: "text-white", path: "/news" },
  { label: "Career Guidance", icon: Briefcase, color: "bg-purple-500", bgLight: "bg-purple-50", iconColor: "text-white", path: "/blog" },
  { label: "News", icon: Clock, color: "bg-red-500", bgLight: "bg-red-50", iconColor: "text-white", path: "/news" },
  { label: "Scholarships", icon: Star, color: "bg-indigo-500", bgLight: "bg-indigo-50", iconColor: "text-white", path: "/scholarships" },
  { label: "Results", icon: Trophy, color: "bg-indigo-500", bgLight: "bg-indigo-50", iconColor: "text-white", path: "/news" },
];

export function CategoryChips() {
  return (
    <>


      <section className="py-12 bg-secondary">

        <div className="container mx-auto px-6 custom-padding md:px-0 ">
          <AdsBanner />
          <br />
          {/* Header */}
          <div className="flex flex-col gap-3 mb-6 md:flex-row md:items-center md:justify-between">

            {/* Left Content */}
            <div className="flex flex-col gap-2">

              {/* Icon + Title */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                  <Grid className="w-4 md:w-5 h-4 md:h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg md:text-2xl font-bold text-foreground">
                    Explore by Categories
                  </h2>

                </div>
              </div>

              {/* Mobile Button */}
              <Link
                href="/colleges"
                className="text-primary font-medium flex items-center gap-1 hover:text-primary transition-colors text-sm md:hidden"
              >
                View All <ChevronRight className="w-4 h-4" />
              </Link>

            </div>

            {/* Desktop Button */}
            <div className="hidden md:flex">
              <Link
                href="/colleges"
                className="text-primary font-medium flex items-center gap-1 hover:text-primary transition-colors text-sm"
              >
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

          </div>

          {/* Category Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {CATEGORIES.map((category, index) => {
              const Icon = category.icon;
              return (
                <Link
                  key={index}
                  href={category.path}
                  className="group bg-background rounded-xl p-4 md:p-5 shadow-sm hover:shadow-md transition-all border border-border hover:border-border block"
                >
                  <div className="flex items-center gap-3 md:gap-4">

                    {/* Icon */}
                    <div className={`w-10 h-10 md:w-12 md:h-12 ${category.color} rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-5 md:w-6 h-5 md:h-6 ${category.iconColor}`} />
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-foreground font-semibold text-sm md:text-base mb-1 group-hover:text-primary transition-colors">
                        {category.label}
                      </h3>
                      <p className="text-muted-foreground text-xs md:text-sm">
                        Explore now
                      </p>
                    </div>

                  </div>
                </Link>
              );
            })}
          </div>

        </div>
      </section>
    </>
  );
}
