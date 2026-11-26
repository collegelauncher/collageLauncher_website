import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/common";
import { getBlogBySlug, getRelatedBlogs, blogs } from "@/data/blogs";
import { Calendar, Clock, User, ArrowLeft, ArrowRight, Tag, ChevronLeft } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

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
    console.error("Failed to generate static params for blogs:", e);
  }
  return blogs.map((blog) => ({
    slug: blog.slug,
  }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  
  let title = "Blog";
  let description = "Read our latest blog articles.";
  
  try {
    const res = await fetch(`${API_URL}/public/blogs/${slug}`);
    const data = await res.json();
    if (data.success && data.data) {
      title = data.data.title;
      description = data.data.excerpt || data.data.content?.substring(0, 160) || description;
    } else {
      const staticBlog = getBlogBySlug(slug);
      if (staticBlog) {
        title = staticBlog.title;
        description = staticBlog.excerpt || description;
      }
    }
  } catch (e) {
    const staticBlog = getBlogBySlug(slug);
    if (staticBlog) {
      title = staticBlog.title;
      description = staticBlog.excerpt || description;
    }
  }

  return {
    title: `${title} | CollegeLauncher Blog`,
    description,
  };
}

export default async function BlogDetailsPage({ params }: PageProps) {
  const { slug } = await params;

  let blog = null;
  let relatedBlogs: any[] = [];

  try {
    const res = await fetch(`${API_URL}/public/blogs/${slug}`);
    const data = await res.json();
    if (data.success && data.data) {
      const dbBlog = data.data;
      blog = {
        title: dbBlog.title,
        image: dbBlog.featuredImage || "https://images.unsplash.com/photo-1562774053-701939374585?w=800&h=450&fit=crop",
        category: dbBlog.category || "General",
        tags: dbBlog.tags || [],
        author: {
          name: dbBlog.author?.name || "Dr. Rajesh Sharma",
          image: dbBlog.author?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
          role: "Education Consultant"
        },
        date: dbBlog.publishedAt 
          ? new Date(dbBlog.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
          : new Date(dbBlog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        readTime: `${Math.max(2, Math.ceil((dbBlog.content || "").split(/\s+/).length / 200))} min read`,
        content: dbBlog.content || "",
      };

      try {
        const relRes = await fetch(`${API_URL}/public/blogs?category=${encodeURIComponent(dbBlog.category || "")}&limit=4`);
        const relData = await relRes.json();
        if (relData.success && relData.data?.data) {
          relatedBlogs = relData.data.data
            .filter((b: any) => b.slug !== slug)
            .slice(0, 3)
            .map((b: any) => ({
              id: b._id,
              slug: b.slug,
              title: b.title,
              image: b.featuredImage || "https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=250&fit=crop",
              category: b.category || "General",
              readTime: `${Math.max(2, Math.ceil((b.content || "").split(/\s+/).length / 200))} min read`
            }));
        }
      } catch (err) {
        console.error("Failed to fetch related blogs from API:", err);
      }
    }
  } catch (err) {
    console.error("Failed to fetch blog from API:", err);
  }

  if (!blog) {
    const staticBlog = getBlogBySlug(slug);
    if (!staticBlog) {
      notFound();
    }
    blog = staticBlog;
    relatedBlogs = getRelatedBlogs(slug, 3);
  }

  return (
    <>
      <PageHeader 
        title={blog.title}
        breadcrumbs={[
          { label: "Blog", href: "/blog" },
          { label: blog.category }
        ]}
      />

      <main className="min-h-screen bg-secondary">
        <Container className="py-12">
          <Link 
            href="/blog" 
            className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Blog
          </Link>

          <div className="bg-background rounded-3xl border border-border p-6 md:p-10 mb-10">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="rounded-full bg-primary-100 px-4 py-1 text-sm font-medium text-primary">
                {blog.category}
              </span>
              {blog.tags.slice(0, 3).map((tag: string) => (
                <span key={tag} className="rounded-full bg-secondary px-4 py-1 text-sm font-medium text-muted-foreground">
                  #{tag}
                </span>
              ))}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              {blog.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 mb-8 pb-8 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full overflow-hidden">
                  <Image 
                    src={blog.author.image} 
                    alt={blog.author.name} 
                    width={48} 
                    height={48} 
                    className="object-cover" 
                  />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{blog.author.name}</p>
                  <p className="text-sm text-muted-foreground">{blog.author.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {blog.date}
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-4 w-4" />
                {blog.readTime}
              </div>
            </div>

            {blog.image && (
              <div className="relative w-full h-[320px] md:h-[450px] rounded-2xl overflow-hidden mb-8 shadow-md">
                <Image
                  src={blog.image}
                  alt={blog.title}
                  fill
                  unoptimized
                  className="object-cover"
                  
                />
              </div>
            )}

            <div className="prose prose-lg max-w-none prose-slate">
              {blog.content.split('\n').map((paragraph: string, i: number) => {
                const trimmed = paragraph.trim();
                if (!trimmed) return null;
                if (trimmed.startsWith('## ')) {
                  return <h2 key={i} className="text-2xl font-bold text-foreground mt-8 mb-4">{trimmed.replace('## ', '')}</h2>;
                }
                if (trimmed.startsWith('### ')) {
                  return <h3 key={i} className="text-xl font-bold text-foreground mt-6 mb-3">{trimmed.replace('### ', '')}</h3>;
                }
                if (trimmed.startsWith('- ')) {
                  const content = trimmed.replace('- ', '');
                  if (content.startsWith('**') && content.includes('**:')) {
                    const parts = content.split('**:');
                    const bold = parts[0].replace(/\*\*/g, '').trim();
                    const rest = parts.slice(1).join('**:').trim();
                    return (
                      <div key={i} className="flex gap-2 ml-4 mb-2">
                        <span className="text-primary font-semibold">{bold}:</span>
                        <span className="text-muted-foreground">{rest}</span>
                      </div>
                    );
                  }
                  return <li key={i} className="text-muted-foreground ml-4 mb-1 list-disc">{content}</li>;
                }
                if (trimmed.startsWith('1. ') || trimmed.startsWith('2. ') || trimmed.startsWith('3. ')) {
                  return <li key={i} className="text-muted-foreground ml-4 mb-1 list-decimal">{trimmed.replace(/^\d+\. /, '')}</li>;
                }
                if (trimmed.startsWith('#### ')) {
                  return <h4 key={i} className="text-lg font-semibold text-foreground mt-4 mb-2">{trimmed.replace('#### ', '')}</h4>;
                }
                return <p key={i} className="text-muted-foreground mb-4 leading-relaxed">{trimmed}</p>;
              })}
            </div>

            <div className="mt-10 pt-8 border-t border-border">
              <div className="flex flex-wrap gap-2">
                {blog.tags.map((tag: string) => (
                  <span key={tag} className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm text-muted-foreground">
                    <Tag className="h-3 w-3" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {relatedBlogs.length > 0 && (
            <div className="mb-16">
              <h2 className="text-2xl font-bold text-foreground mb-8">Related Articles</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {relatedBlogs.map((related) => (
                  <Link
                    key={related.id}
                    href={`/blog/${related.slug}`}
                    className="group bg-background rounded-2xl border border-border overflow-hidden transition-all hover:border-primary/30 hover:shadow-lg"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={related.image}
                        alt={related.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <span className="text-xs text-primary font-medium">{related.category}</span>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mt-1">
                        {related.title}
                      </h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                        <Clock className="h-3 w-3" />
                        {related.readTime}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </Container>
      </main>
    </>
  );
}