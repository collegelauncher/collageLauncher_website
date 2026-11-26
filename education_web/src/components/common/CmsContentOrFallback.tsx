"use client";

import { useQuery } from "@tanstack/react-query";
import apiClient from "@/services/apiClient";
import React from "react";

interface CmsContentOrFallbackProps {
  slug: string;
  fallback: React.ReactNode;
}

export default function CmsContentOrFallback({ slug, fallback }: CmsContentOrFallbackProps) {
  const { data: pageRes, isLoading } = useQuery({
    queryKey: ["cms-page-override", slug],
    queryFn: async () => {
      const res = await apiClient.get(`/public/pages/${slug}`);
      return res.data.data;
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (pageRes && pageRes.content) {
    return (
      <div className="bg-background border border-border rounded-2xl shadow-soft p-6 md:p-10 my-8">
        <article 
          className="prose prose-slate max-w-none text-foreground leading-relaxed"
          dangerouslySetInnerHTML={{ __html: pageRes.content }}
        />
      </div>
    );
  }

  return <>{fallback}</>;
}
