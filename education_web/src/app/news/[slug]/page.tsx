import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/shared/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge } from "@/components/shared/Badge";
import {
  Calendar, Clock, User, Share2, ArrowLeft, MessageCircle,
  ThumbsUp, Bookmark, Twitter, Facebook, Linkedin, Link2
} from "lucide-react";
import { articles } from "@/features/news/data";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://lightseagreen-deer-821963.hostingersite.com/api"
    : "http://localhost:5000/api");

export async function generateStaticParams() {
  try {
    const res = await fetch(`${API_URL}/public/blogs?limit=100`);
    const data = await res.json();
    if (data.success && data.data?.data) {
      return data.data.data.map((blog: any) => ({
        slug: blog.slug,
      }));
    }
  } catch (e) {
    console.error("Failed to generate static params for news:", e);
  }
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let article = null;
  let relatedArticles: any[] = [];

  try {
    const res = await fetch(`${API_URL}/public/blogs/${slug}`);
    const data = await res.json();
    if (data.success && data.data) {
      const dbBlog = data.data;
      article = {
        id: dbBlog._id,
        slug: dbBlog.slug,
        title: dbBlog.title,
        description: dbBlog.excerpt || dbBlog.content?.substring(0, 150) || "",
        image: dbBlog.featuredImage || "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=400&fit=crop",
        category: dbBlog.category || "General",
        featured: dbBlog.status === "published",
        date: dbBlog.publishedAt || dbBlog.createdAt,
        readTime: Math.max(2, Math.ceil((dbBlog.content || "").split(/\s+/).length / 200)),
        content: dbBlog.content || "",
        tags: dbBlog.tags || [],
        author: {
          name: dbBlog.author?.name || "Dr. Rajesh Sharma",
          avatar: dbBlog.author?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop"
        }
      };

      try {
        const relRes = await fetch(`${API_URL}/public/blogs?category=${encodeURIComponent(dbBlog.category || "")}&limit=4`);
        const relData = await relRes.json();
        if (relData.success && relData.data?.data) {
          relatedArticles = relData.data.data
            .filter((b: any) => b.slug !== slug)
            .slice(0, 3)
            .map((b: any) => ({
              id: b._id,
              slug: b.slug,
              title: b.title,
              image: b.featuredImage || "https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=250&fit=crop",
              date: b.publishedAt || b.createdAt
            }));
        }
      } catch (err) {
        console.error("Failed to fetch related news from API:", err);
      }
    }
  } catch (err) {
    console.error("Failed to fetch news from API:", err);
  }

  if (!article) {
    const staticArticle = articles.find(a => a.slug === slug);
    if (!staticArticle) {
      notFound();
    }
    article = staticArticle;
    relatedArticles = articles
      .filter(a => a.slug !== slug && a.category === staticArticle.category)
      .slice(0, 3);
  }

  return (
    <>
      <PageHeader
        title={article.title}
        subtitle={article.description}
        breadcrumbs={[
          { label: "News", href: "/news" },
          { label: article.category, href: `/news?category=${article.category}` },
          { label: article.title }
        ]}
      />

      <main className="min-h-screen bg-background">
        <Container className="py-12">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* LEFT: Main Content */}
            <div className="lg:col-span-2">
              {/* Article Header */}
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <Badge variant="default" className="bg-primary text-white border-primary">
                    {article.category}
                  </Badge>
                  {article.featured && (
                    <Badge variant="warning" className="bg-accent-light text-accent-hover border-accent-light">
                      Featured
                    </Badge>
                  )}
                </div>

                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4 leading-tight">
                  {article.title}
                </h1>

                <div className="flex items-center gap-6 text-sm text-muted-foreground mb-6">
                  <div className="flex items-center gap-2">
                    <div className="h-10 w-10 rounded-full overflow-hidden bg-border">
                      {article.author.avatar ? (
                        <img src={article.author.avatar} alt={article.author.name} className="h-full w-full object-cover" />
                      ) : (
                        <User className="h-full w-full p-2 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{article.author.name}</p>
                      <p className="text-xs">Author</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(article.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{article.readTime} min read</span>
                  </div>
                </div>

                {/* Cover Image */}
                <div className="relative aspect-[16/9] rounded-2xl overflow-hidden mb-8">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
              unoptimized
                    className="object-cover"
                    priority
                  />
                </div>

                {/* Article Content */}
                <div className="prose prose-lg max-w-none text-muted-foreground leading-relaxed">
                  {article.content.split("\n\n").map((para: string, idx: number) => (
                    <p key={idx} className="mb-6">
                      {para}
                    </p>
                  ))}
                </div>

                {/* Tags */}
                {article.tags && article.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-border">
                    {article.tags.map((tag: string, i: number) => (
                       <Badge key={i} variant="default" className="bg-secondary">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Share Buttons */}
                <div className="flex items-center gap-4 mt-8 pt-6 border-t border-border">
                  <span className="text-sm font-medium text-foreground">Share this article:</span>
                  <button className="p-2 rounded-full bg-primary-50 text-primary hover:bg-primary-100 transition-colors">
                    <Twitter className="h-5 w-5" />
                  </button>
                  <button className="p-2 rounded-full bg-primary-50 text-primary hover:bg-primary-100 transition-colors">
                    <Facebook className="h-5 w-5" />
                  </button>
                  <button className="p-2 rounded-full bg-primary-50 text-primary hover:bg-primary-100 transition-colors">
                    <Linkedin className="h-5 w-5" />
                  </button>
                  <button className="p-2 rounded-full bg-secondary text-muted-foreground hover:bg-secondary transition-colors">
                    <Link2 className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Author Bio */}
              <Card className="p-6 mt-8">
                <div className="flex items-start gap-4">
                  <div className="h-16 w-16 rounded-full overflow-hidden bg-border">
                    {article.author.avatar ? (
                      <img src={article.author.avatar} alt={article.author.name} className="h-full w-full object-cover" />
                    ) : (
                      <User className="h-full w-full p-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground">{article.author.name}</h3>
                    <p className="text-muted-foreground mb-3">Education Writer at EduPortal</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Passionate about education and career guidance. Writing to help students make informed decisions about their future.
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* RIGHT: Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Related Articles */}
              {relatedArticles.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-foreground mb-4">Related Articles</h3>
                  <div className="space-y-4">
                    {relatedArticles.map((related) => (
                      <Link key={related.id} href={`/news/${related.slug}`}>
                        <Card className="group flex gap-4 p-4 hover:shadow-md transition-all">
                          <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-lg">
                            <img src={related.image} alt={related.title} className="h-full w-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-foreground text-sm mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                              {related.title}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              {new Date(related.date).toLocaleDateString()}
                            </p>
                          </div>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA */}
              <Card className="p-6 bg-gradient-to-br from-primary-50 to-secondary border-primary/10 text-center">
                <h3 className="text-lg font-bold text-foreground mb-3">Never Miss an Update</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Subscribe to our newsletter for the latest education news.
                </p>
                <div className="space-y-2">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full h-10 px-4 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                  <Button size="sm" className="w-full rounded-full">
                    Subscribe
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </Container>
      </main>
    </>
  );
}
