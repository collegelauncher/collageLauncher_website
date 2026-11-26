import { FileText } from "lucide-react";
import { NewsArticle } from "@/types";
import { BlogCard } from "@/components/common/BlogCard";

interface MoreArticlesProps {
  articles: NewsArticle[];
}

export function MoreArticles({ articles }: MoreArticlesProps) {
  return (
    <section className="py-10 bg-secondary">
      <div className="container mx-auto px-6 custom-padding md:px-0 ">

        {/* Heading with Icon */}
        <div className="mb-6 flex items-center gap-2">
          <div className="w-8 h-8 md:w-10 md:h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <FileText className="w-4 md:w-5 h-4 md:h-5 text-white" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-foreground">
            More Articles for You
          </h2>
        </div>

        {/* Cards */}
        <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 px-6 md:px-0">
          {articles.map((article) => (
            <div key={article.id} className="flex-shrink-0 w-[260px] snap-start">
              <BlogCard article={article} />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
