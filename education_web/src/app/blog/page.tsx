"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/common";
import { cn } from "@/lib/utils";
import { Calendar, ArrowRight, Search } from "lucide-react";
import { blogService } from "@/services/blog.service";

const BLOG_CATEGORIES = ["All", "Engineering", "Medical", "Management", "Career Guidance", "Admissions", "Exams"];

const staticBlogs = [
  {
    id: 1,
    slug: "top-engineering-colleges-2024",
    title: "Top 10 Engineering Colleges in India 2024 - NIRF Rankings",
    excerpt: "Discover the best engineering colleges based on NIRF rankings, placements, industry connections, and faculty quality.",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=250&fit=crop",
    category: "Engineering",
    date: "April 5, 2024",
    readTime: "8 min read",
  },
  {
    id: 2,
    slug: "career-options-after-12th",
    title: "Career Options After 12th: Complete Guide for Science, Commerce & Arts",
    excerpt: "Confused about your career path after 12th? Here are the best career options based on your stream and interests.",
    image: "https://images.unsplash.com/photo-1523050854058-8df2095f0d38?w=400&h=250&fit=crop",
    category: "Career Guidance",
    date: "April 3, 2024",
    readTime: "12 min read",
  },
  {
    id: 3,
    slug: "gate-colleges-cutoff",
    title: "GATE 2024: Colleges Accepting GATE Score for MTech Admissions",
    excerpt: "Complete list of IITs, NITs, and other premier institutes accepting GATE score for M.Tech admissions.",
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=400&h=250&fit=crop",
    category: "Admissions",
    date: "April 1, 2024",
    readTime: "6 min read",
  },
  {
    id: 4,
    slug: "neet-cutoff-2024",
    title: "NEET 2024 Expected Cutoff: Category-wise College Predictor",
    excerpt: "Check expected NEET cutoff scores and predict your chances of getting into top medical colleges.",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&h=250&fit=crop",
    category: "Medical",
    date: "March 28, 2024",
    readTime: "7 min read",
  },
  {
    id: 5,
    slug: "mba-colleges-iim-packages",
    title: "Top MBA Colleges in India with Highest Placement Packages 2024",
    excerpt: "Explore IIMs and other top B-schools with highest average placement packages and top recruiters.",
    image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&h=250&fit=crop",
    category: "Management",
    date: "March 25, 2024",
    readTime: "9 min read",
  },
  {
    id: 6,
    slug: "jee-advanced-strategy",
    title: "JEE Advanced 2024: Last Month Preparation Strategy",
    excerpt: "Expert tips and strategy for last month preparation to crack JEE Advanced and get into top IITs.",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=250&fit=crop",
    category: "Exams",
    date: "March 20, 2024",
    readTime: "10 min read",
  },
];

export default function BlogPage() {
  const { data: blogsRes } = useQuery({
    queryKey: ["blog-list"],
    queryFn: () => blogService.getBlogs({ limit: 1000 }),
  });

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const activeBlogs = useMemo(() => {
    const fetched = blogsRes?.data?.data;
    if (fetched && fetched.length > 0) {
      return fetched.map((blog: any) => ({
        id: blog._id,
        slug: blog.slug,
        title: blog.title,
        excerpt: blog.excerpt || blog.content?.substring(0, 150) || "",
        image: blog.featuredImage || "https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=250&fit=crop",
        category: blog.category || "General",
        date: blog.publishedAt 
          ? new Date(blog.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
          : new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        readTime: `${Math.max(2, Math.ceil((blog.content || "").split(/\s+/).length / 200))} min read`
      }));
    }
    return staticBlogs;
  }, [blogsRes]);

  const filteredBlogs = useMemo(() => {
    return activeBlogs.filter((blog: any) => {
      const matchesCategory = selectedCategory === "All" || blog.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch = searchQuery === "" || 
        blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeBlogs, selectedCategory, searchQuery]);

  return (
    <>
      <PageHeader 
        title="Our Blog"
        subtitle="Latest articles on colleges, courses, admissions, and career guidance"
        breadcrumbs={[{ label: "Blog" }]}
      />

      <section className="py-12 bg-secondary">
        <Container>
          {/* Search & Category Filter */}
          <div className="mb-10 flex flex-col md:flex-row gap-6 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-12 pl-12 pr-4 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-transparent transition-all"
              />
            </div>
            
            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2 justify-center">
              {BLOG_CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                    selectedCategory.toLowerCase() === category.toLowerCase()
                      ? "bg-primary text-white border-primary shadow-md"
                      : "bg-background text-muted-foreground border-border hover:bg-secondary-light"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {filteredBlogs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No blogs found matching your criteria.</p>
              <button 
                onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}
                className="mt-4 text-primary hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredBlogs.map((blog: any) => (
                <Link
                  key={blog.id}
                  href={`/blog/${blog.slug}`}
                  className="group bg-background rounded-2xl border border-border overflow-hidden transition-all hover:border-primary/30 hover:shadow-lg"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={blog.image}
                      alt={blog.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground">
                        {blog.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="mb-2 text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {blog.title}
                    </h3>
                    <p className="mb-4 text-sm text-muted-foreground line-clamp-2">
                      {blog.excerpt}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        {blog.date}
                      </div>
                      <span className="flex items-center gap-1 text-sm text-primary font-medium group-hover:underline">
                        Read More <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
