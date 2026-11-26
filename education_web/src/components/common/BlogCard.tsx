"use client";

import { Bookmark, ThumbsUp, Share2 } from "lucide-react";
import { NewsArticle } from "@/types";
import Image from "next/image";

import Link from "next/link";

interface BlogCardProps {
  article: NewsArticle;
}

export function BlogCard({ article }: BlogCardProps) {
  const badgeColors: Record<string, string> = {
    blue: "bg-primary-100 text-primary",
    green: "bg-green-100 text-green-700",
    yellow: "bg-yellow-100 text-yellow-700",
    red: "bg-red-100 text-red-700",
    purple: "bg-purple-100 text-purple-700",
    orange: "bg-accent-light text-accent-hover",
    white: "bg-green-500 text-white",
  };

  return (
    <Link href={`/blog/${article.slug}`}>
      <div className="bg-background rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border border-border">
        {/* Image Section - Full width at top */}
        <div className="relative overflow-hidden rounded-t-xl" style={{ height: "190px" }}>
          <Image
            src={article.image}
            alt={article.title}
            fill
            className="object-cover"
          />
          {/* Bookmark Icon */}
          <button className="absolute top-3 right-3 w-8 h-8 bg-background/80 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-background transition-colors z-10" onClick={(e) => e.stopPropagation()}>
            <Bookmark className="w-4 h-4 text-muted-foreground" />
          </button>
          {/* Category Badge */}
          <div className="absolute top-3 left-3">
            <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${badgeColors[article.categoryBadge] || badgeColors.white}`}>
              {article.category}
            </span>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-4">
          <h4 className="text-foreground font-semibold text-base leading-snug line-clamp-2 mb-2">
            {article.title}
          </h4>
          <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
            {article.description}
          </p>
          {/* Bottom Meta */}
          <div className="flex items-center justify-between pt-3 border-t border-border">
            <span className="text-muted-foreground text-xs">
              {article.date} • {article.readTime}
            </span>
            <div className="flex gap-2">
              <button className="text-muted-foreground hover:text-accent transition-colors" onClick={(e) => e.stopPropagation()}>
                <ThumbsUp className="h-3.5 w-3.5" />
              </button>
              <button className="text-muted-foreground hover:text-primary-500 transition-colors" onClick={(e) => e.stopPropagation()}>
                <Share2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
