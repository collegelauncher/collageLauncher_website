"use client";

import { useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { HeroSlider, PopularColleges, FilterWithAdsLayout, MatchingColleges, NewsSection, CategoryChips, NewsletterSection, Stats, Testimonials, CTASection, MoreArticles } from "@/features/home";
import { BlogCard } from "@/components/common/BlogCard";
import { useAuth } from "@/context/AuthContext";
import { useApplication } from "@/context/ApplicationContext";
import apiClient from "@/services/apiClient";
import { heroSlides, matchingColleges, latestArticles, moreArticles } from "@/features/home/data/homepage";
import AdsBanner from "@/components/common/AdsBanner";
import { blogService } from "@/services/blog.service";

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const { setAdmissionOpen } = useApplication();

  useEffect(() => {
    let delayTimer: NodeJS.Timeout;
    let hasTriggered = false;

    const triggerPopup = () => {
      if (hasTriggered) return;
      if (typeof window === "undefined") return;
      if (sessionStorage.getItem("admission_popup_submitted") === "true") return;

      const closedTime = localStorage.getItem("admission_popup_closed_time");
      if (closedTime) {
        const elapsed = Date.now() - parseInt(closedTime);
        if (elapsed < 24 * 60 * 60 * 1000) return; // 24 hours cooldown
      }

      if (sessionStorage.getItem("has_active_application") === "true") return;

      hasTriggered = true;
      setAdmissionOpen(true);
    };

    // Trigger on genuine scroll engagement or after 12s of active browsing
    const handleScroll = () => {
      if (window.scrollY > 600) {
        triggerPopup();
        window.removeEventListener("scroll", handleScroll);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    delayTimer = setTimeout(() => {
      triggerPopup();
    }, 12000);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (delayTimer) clearTimeout(delayTimer);
    };
  }, [setAdmissionOpen]);

  const { data: blogsRes } = useQuery({
    queryKey: ["home-blogs"],
    queryFn: () => blogService.getBlogs({ limit: 12 }),
  });

  const getCategoryBadgeColor = (category: string): "blue" | "green" | "purple" | "red" | "white" | "yellow" => {
    const cat = (category || "").toLowerCase();
    if (cat.includes("admission")) return "white";
    if (cat.includes("engineering")) return "blue";
    if (cat.includes("result")) return "green";
    if (cat.includes("exam")) return "yellow";
    if (cat.includes("guidance") || cat.includes("career")) return "red";
    return "purple";
  };

  const mapDbBlogToNewsArticle = (blog: any) => {
    return {
      id: blog._id,
      slug: blog.slug,
      title: blog.title,
      description: blog.excerpt || blog.content?.substring(0, 150) || "",
      image: blog.featuredImage || "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=400&fit=crop",
      category: (blog.category || "General").toUpperCase(),
      categoryBadge: getCategoryBadgeColor(blog.category),
      date: blog.publishedAt 
        ? new Date(blog.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      readTime: `${Math.max(2, Math.ceil((blog.content || "").split(/\s+/).length / 200))} min read`
    };
  };

  const featuredArticle = useMemo(() => {
    const fetched = blogsRes?.data?.data;
    if (fetched && fetched.length > 0) {
      return mapDbBlogToNewsArticle(fetched[0]);
    }
    return latestArticles[0];
  }, [blogsRes]);

  const listArticles = useMemo(() => {
    const fetched = blogsRes?.data?.data;
    if (fetched && fetched.length > 1) {
      return fetched.slice(1, 5).map(mapDbBlogToNewsArticle);
    }
    return latestArticles.slice(1);
  }, [blogsRes]);

  const extraArticles = useMemo(() => {
    const fetched = blogsRes?.data?.data;
    if (fetched && fetched.length > 5) {
      return fetched.slice(5, 13).map(mapDbBlogToNewsArticle);
    }
    return moreArticles;
  }, [blogsRes]);

  return (
    <div className="min-h-screen">
      {/* HERO SECTION (SLIDER + TRENDING PANEL) */}
      <section>
        <HeroSlider />
      </section>

      {/* POPULAR COLLEGES SLIDER */}
      <PopularColleges />

      {/* ADS BANNER */}
      <AdsBanner slot="home2" />

      {/* FIND YOUR PERFECT COLLEGE FILTER */}
      <FilterWithAdsLayout />

      {/* MATCHING COLLEGES GRID */}
      <MatchingColleges />

      {/* LATEST NEWS & ARTICLES */}
      <NewsSection featured={featuredArticle} articles={listArticles} />

      {/* EXPLORE BY CATEGORIES */}
      <CategoryChips />

      {/* MORE ARTICLES */}
      <MoreArticles articles={extraArticles} />

      {/* NEWSLETTER */}
      <NewsletterSection />

      {/* STATS */}
      <Stats />

      {/* TESTIMONIALS */}
      <Testimonials />

      {/* CALL TO ACTION */}
      <CTASection />
    </div>
  );
}
