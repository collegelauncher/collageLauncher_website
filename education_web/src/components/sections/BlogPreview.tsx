import Link from "next/link";
import Image from "next/image";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Calendar, ArrowRight } from "lucide-react";

const BLOGS = [
  {
    id: 1,
    slug: "top-colleges-2024",
    title: "Top 10 Engineering Colleges in India 2024",
    excerpt: "Discover the best engineering colleges based on NIRF rankings, placements, and industry connections.",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=250&fit=crop",
    category: "Engineering",
    date: "April 5, 2024",
    readTime: "5 min read"
  },
  {
    id: 2,
    slug: "career-guidance-after-12th",
    title: "Career Guidance: What After 12th?",
    excerpt: "Confused about your career path after 12th? Here are the best options based on your stream.",
    image: "https://images.unsplash.com/photo-1523050854058-8df2095f0d38?w=400&h=250&fit=crop",
    category: "Career Guidance",
    date: "April 3, 2024",
    readTime: "7 min read"
  },
  {
    id: 3,
    slug: "gate-score-colleges",
    title: "GATE Score: Which Colleges Accept It?",
    excerpt: "Complete list of IITs, NITs, and other premier institutes accepting GATE score for admissions.",
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=400&h=250&fit=crop",
    category: "Admissions",
    date: "April 1, 2024",
    readTime: "6 min read"
  },
];

export function BlogPreview() {
  return (
    <section className="bg-secondary py-12 md:py-16">
      <div className="container mx-auto px-6">
        <SectionHeader
          title="Latest from Our Blog"
          subtitle="Blog"
          buttonText="View All Blogs"
          buttonLink="/blog"
          className="mb-8 md:mb-12"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {BLOGS.map((blog) => (
            <Link
              key={blog.id}
              href={`/blog/${blog.slug}`}
              className="group bg-background rounded-xl border border-border overflow-hidden transition-all hover:border-accent hover:shadow-lg"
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
              <div className="p-4 md:p-5">
                <h3 className="mb-2 text-lg md:text-xl font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-2 leading-tight">
                  {blog.title}
                </h3>
                <p className="mb-4 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                  {blog.excerpt}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {blog.date}
                  </div>
                  <span className="flex items-center gap-1 text-sm text-accent font-medium group-hover:underline">
                    Read More <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
