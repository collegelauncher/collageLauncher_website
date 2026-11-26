 "use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/shared/Card";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { articles as staticArticles } from "@/features/news/data";
import { Search, Filter, X, Calendar, Clock, User } from "lucide-react";
import { blogService } from "@/services/blog.service";

const CATEGORIES = [
  { value: "All", label: "All Categories" },
  { value: "engineering", label: "Engineering" },
  { value: "medical", label: "Medical" },
  { value: "management", label: "Management" },
  { value: "career", label: "Career" },
  { value: "admissions", label: "Admissions" },
];

export default function NewsPage() {
  const { data: blogsRes } = useQuery({
    queryKey: ["news-list"],
    queryFn: () => blogService.getBlogs({ limit: 1000 }),
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);

  const activeArticles = useMemo(() => {
    const fetched = blogsRes?.data?.data;
    if (fetched && fetched.length > 0) {
      return fetched.map((blog: any) => ({
        id: blog._id,
        slug: blog.slug,
        title: blog.title,
        description: blog.excerpt || blog.content?.substring(0, 150) || "",
        image: blog.featuredImage || "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=400&fit=crop",
        category: blog.category || "General",
        date: blog.publishedAt || blog.createdAt,
        readTime: `${Math.max(2, Math.ceil((blog.content || "").split(/\s+/).length / 200))} min read`,
        author: {
          name: blog.author?.name || "Dr. Rajesh Sharma"
        }
      }));
    }
    return staticArticles;
  }, [blogsRes]);

  const filteredArticles = useMemo(() => {
    let result = [...activeArticles];

    if (searchQuery) {
      result = result.filter(a =>
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (selectedCategory !== "All") {
      result = result.filter(a => a.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    switch (sortBy) {
      case "newest":
        result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        break;
       case "popular":
         result.sort((a, b) => parseInt(b.readTime) - parseInt(a.readTime));
         break;
      default:
        break;
    }

    return result;
  }, [activeArticles, searchQuery, selectedCategory, sortBy]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
  };

  const hasActiveFilters = searchQuery || selectedCategory !== "All";

  return (
    <>
      <PageHeader
        title="News & Articles"
        subtitle="Stay informed with the latest education news, updates, and insights"
        breadcrumbs={[{ label: "News" }]}
      />

      <main className="min-h-screen bg-secondary">
        <Container className="py-12">
          {/* Search & Filter Bar */}
          <div className="mb-8 flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-12 pl-12 pr-4 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-transparent transition-all"
                />
              </div>

                {/* Sort */}
                <div className="w-full md:w-48">
                  <Select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    options={[
                      { value: "newest", label: "Newest First" },
                      { value: "popular", label: "Most Read" },
                    ]}
                  />
                </div>

              {/* Mobile Filter Toggle */}
              <Button
                variant="outline"
                className="lg:hidden gap-2"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4" />
                {showFilters ? "Hide Filters" : "Show Filters"}
              </Button>
            </div>

            {/* Desktop Filters */}
            <div className={`${showFilters ? "block" : "hidden lg:block"} lg:flex lg:items-center lg:gap-6`}>
              <div className="flex flex-wrap gap-3">
                 {/* Category */}
                 <div className="w-full md:w-auto">
                   <Select
                     value={selectedCategory}
                     onChange={(e) => setSelectedCategory(e.target.value)}
                     options={CATEGORIES}
                   />
                </div>

                {/* Clear */}
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1.5 h-10">
                    <X className="h-4 w-4" /> Clear all
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-6">
            <p className="text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{filteredArticles.length}</span> articles
            </p>
          </div>

          {/* Articles Grid */}
          {filteredArticles.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article) => (
                <Card
                  key={article.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-all hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute left-4 top-4">
                      <Badge variant="default" className="bg-primary text-white border-primary">
                        {article.category}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="mb-2 text-xl font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors leading-tight">
                      {article.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                      {article.description}
                    </p>

                    <div className="flex items-center justify-between text-sm text-muted-foreground pt-4 border-t border-border">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span className="truncate max-w-[120px]">{article.author.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(article.date).toLocaleDateString()}
                      </div>
                    </div>

                    <Link href={`/news/${article.slug}`}>
                      <Button variant="outline" size="sm" className="w-full mt-4 rounded-full">
                        Read More
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No articles found</h3>
              <p className="text-muted-foreground mb-4">Try adjusting your search or filters</p>
              <Button onClick={clearFilters}>Clear Filters</Button>
            </div>
          )}
        </Container>
      </main>
    </>
  );
}
