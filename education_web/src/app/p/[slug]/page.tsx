"use client";

import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loader } from "@/components/common";
import { AlertCircle } from "lucide-react";
import apiClient from "@/services/apiClient";
import React from "react";

interface PageDetail {
  title: string;
  slug: string;
  content: string;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
  };
}

export default function DynamicCmsPage({ params }: { params: Promise<{ slug: string }> }) {
  const unwrappedParams = React.use(params as any) as any;
  const slug = unwrappedParams?.slug || "";

  const { data: pageRes, isLoading, error } = useQuery({
    queryKey: ["cms-page", slug],
    queryFn: async () => {
      const res = await apiClient.get(`/public/pages/${slug}`);
      return res.data.data as PageDetail;
    },
    enabled: !!slug,
    retry: 1
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20 bg-secondary">
        <Loader size="lg" />
      </div>
    );
  }

  if (error || !pageRes) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center py-20 bg-secondary px-4">
        <div className="text-center max-w-md bg-background border border-border rounded-3xl p-8 shadow-md">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500 border border-red-100">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-foreground mb-2">Page Not Found</h1>
          <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
            The page you are looking for could not be found. It may have been removed, renamed, or is temporarily unavailable.
          </p>
          <a
            href="/"
            className="inline-flex items-center justify-center px-6 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-hover transition-colors font-semibold text-sm active:scale-95 cursor-pointer shadow-md"
          >
            Go to Homepage
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-secondary min-h-screen pb-16">
      <PageHeader
        title={pageRes.title}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: pageRes.title, href: `/p/${pageRes.slug}` }
        ]}
      />

      <div className="container mx-auto px-6 max-w-4xl mt-10">
        <div className="bg-background border border-border rounded-2xl shadow-soft p-6 md:p-10">
          <article 
            className="prose prose-slate max-w-none text-foreground leading-relaxed"
            dangerouslySetInnerHTML={{ __html: pageRes.content }}
          />
        </div>
      </div>
    </div>
  );
}
