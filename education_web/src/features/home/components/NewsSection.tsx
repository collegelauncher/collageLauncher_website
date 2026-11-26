"use client";

import { NewsArticle } from "@/types";
import { FileText, ChevronRight, Calendar, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface NewsSectionProps {
  featured: NewsArticle;
  articles: NewsArticle[];
}

export function NewsSection({ featured, articles }: NewsSectionProps) {
  return (
    <section className="py-12 w-full">
      {/* Full-width wrapper - mobile: px-4 only, desktop: container */}
      <div className="w-full md:container custom-padding md:mx-auto  px-6 md:px-0">
        {/* Header - Mobile: flex-col layout | Desktop: row layout */}
        <div className="flex flex-col gap-3 mb-6 md:flex-row md:items-center md:justify-between">

          {/* Left side: Icon + Title + Button */}
          <div className="flex flex-col gap-2">

            {/* Icon + Title */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 md:w-5 h-4 md:h-5 text-white" />
              </div>
              <h2 className="text-lg md:text-2xl font-bold text-foreground">
                Latest News & Articles
              </h2>
            </div>

            {/* Button (mobile me niche) */}
            <Link
              href="/blog"
              className="text-primary font-medium flex items-center gap-1 hover:text-primary transition-colors text-sm md:hidden"
            >
              View All Articles <ChevronRight className="w-4 h-4" />
            </Link>

          </div>

          {/* Desktop button (right side) */}
          <div className="hidden md:flex">
            <Link
              href="/blog"
              className="text-primary font-medium flex items-center gap-1 hover:text-primary transition-colors text-sm"
            >
              View All Articles <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

        </div>

        {/* Mobile: vertical stack | Desktop: grid layout */}
        <div className="flex flex-col gap-4 md:grid md:grid-cols-1 lg:grid-cols-3 md:gap-2">
          {/* Featured Card */}
          <Link
            href={`/blog/${featured.slug}`}
            className="w-full relative rounded-xl overflow-hidden h-[320px] md:h-[480px] md:col-span-2 group block"
          >
            <Image
              src={featured.image || "https://images.unsplash.com/photo-1562774053-701939374585?w=800&h=450&fit=crop"} unoptimized
              alt={featured.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
            <div className="absolute bottom-0 left-0 p-4 md:p-6">
              <span className="inline-block bg-primary text-white text-xs px-2.5 py-1 rounded-full !w-fit">
                {featured.category}
              </span>
              <h3 className="text-white text-lg md:text-2xl font-bold mt-2 md:mt-3 leading-tight line-clamp-2">
                {featured.title}
              </h3>
              {featured.description && (
                <p className="text-white/80 text-sm line-clamp-2 mt-1 md:mt-2">
                  {featured.description}
                </p>
              )}
              <div className="flex items-center gap-3 md:gap-4 mt-2 md:mt-3 text-xs text-white/70">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 md:w-3.5 md:h-3.5" /> {featured.date}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3 h-3 md:w-3.5 md:h-3.5" /> {featured.readTime}
                </span>
              </div>
            </div>
          </Link>

          {/* Right Side - Stacked Articles */}
          <div className="w-full flex flex-col gap-3 md:gap-4">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/blog/${article.slug}`}
                className="flex gap-3 md:gap-4 bg-background rounded-lg md:rounded-xl p-3 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="relative w-20 md:w-24 h-16 md:h-20 flex-shrink-0 rounded-lg overflow-hidden">
                  <Image
                    src={article.image || "https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=250&fit=crop"} unoptimized
                    alt={article.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <NewsBadge category={article.categoryBadge}>{article.category}</NewsBadge>
                  <h4 className="text-foreground font-semibold text-sm mt-1 md:mt-1.5 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                    {article.title}
                  </h4>
                  <p className="text-muted-foreground text-xs mt-0.5 md:mt-1">
                    {article.date} • {article.readTime}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function NewsBadge({ children, category }: { children: React.ReactNode; category: string }) {
  const badgeStyles: Record<string, string> = {
    blue: "bg-primary-100 text-primary",
    green: "bg-green-100 text-green-700",
    yellow: "bg-yellow-100 text-yellow-700",
    red: "bg-red-100 text-red-700",
    purple: "bg-purple-100 text-purple-700",
    orange: "bg-accent-light text-accent-hover",
    white: "bg-green-500 text-white",
  };

  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 !w-fit text-xs font-medium ${badgeStyles[category] || badgeStyles.white}`}>
      {children}
    </span>
  );
}
