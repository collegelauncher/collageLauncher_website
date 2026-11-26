"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { RiEditLine, RiDeleteBinLine, RiCheckboxCircleLine, RiCloseCircleLine, RiLoader4Line } from "react-icons/ri";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import { getBlogById, publishBlog, deleteBlog, updateBlog } from "@/feature/cms/api/cms.service";
import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";

const getStatusBadge = (status) => {
  if (status === "published") {
    return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-semibold uppercase tracking-wider rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />Published</span>;
  }
  return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-semibold uppercase tracking-wider rounded-lg bg-gray-100 text-gray-600 border border-gray-200"><span className="w-1.5 h-1.5 rounded-full bg-gray-400" />Draft</span>;
};

import { useMemo } from "react";

const defaultFormData = {
  title: "",
  slug: "",
  category: "",
  tags: "",
  excerpt: "",
  content: "",
  metaTitle: "",
  metaDescription: "",
  status: "draft"
};

export default function BlogDetailPage() {
  const params = useParams();
  const router = useRouter();
  const blogId = params.blogId;
  const invalidate = useInvalidateQueries();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(defaultFormData);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["blog", blogId],
    queryFn: () => getBlogById(blogId),
    enabled: !!blogId
  });

  const prefill = useMemo(() => {
    if (!data) return defaultFormData;
    return {
      title: data.title || "",
      slug: data.slug || "",
      category: data.category || "",
      tags: data.tags?.join(", ") || "",
      excerpt: data.excerpt || "",
      content: data.content || "",
      metaTitle: data.metaTitle || "",
      metaDescription: data.metaDescription || "",
      status: data.status || "draft"
    };
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: (payload) => updateBlog(blogId, payload),
    onSuccess: () => {
      invalidate(["blog", blogId]);
      invalidate(["cms-blogs"]);
      setIsEditing(false);
    }
  });

  const publishMutation = useMutation({
    mutationFn: (status) => publishBlog(blogId, status),
    onSuccess: () => {
      invalidate(["blog", blogId]);
      invalidate(["cms-blogs"]);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteBlog(blogId),
    onSuccess: () => {
      queryClient.invalidateQueries(["cms-blogs"]);
      router.push("/dashboard/cms/blogs");
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePublish = () => {
    const currentStatus = isEditing ? formData.status : data.status;
    const newStatus = currentStatus === "published" ? "draft" : "published";
    publishMutation.mutate(newStatus);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      tags: formData.tags.split(",").map((t) => t.trim()).filter(Boolean)
    };
    updateMutation.mutate(payload);
    setIsEditing(false);
  };

  const handleDelete = () => {
    // Confirm via modal
    if (true) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <RiLoader4Line className="text-4xl animate-spin text-primary-600" />
      </div>
    );
  }

  if (isError || !data) {
    return <div className="text-center text-red-500 py-12">Failed to load blog.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="text-sm text-blue-600 hover:underline">← Back</button>
      </div>

      <Card className="p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            {isEditing ? (
              <input type="text" name="title" value={formData.title} onChange={handleChange} className="text-2xl font-bold text-gray-900 border border-gray-200 rounded-lg px-3 py-2 w-full" />
            ) : (
              <h1 className="text-2xl font-bold text-gray-900">{data.title}</h1>
            )}
            <div className="mt-2 flex items-center gap-3">
              <span className="text-sm text-gray-500">{data.slug}</span>
              {getStatusBadge(data.status)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isEditing && (
              <>
                <Button variant="outline" size="sm" onClick={handlePublish} loading={publishMutation.isPending}>
                  {data.status === "published" ? <RiCloseCircleLine className="mr-1" /> : <RiCheckboxCircleLine className="mr-1" />}
                  {data.status === "published" ? "Unpublish" : "Publish"}
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
                  <RiEditLine className="mr-1" /> Edit
                </Button>
                <Button variant="danger" size="sm" onClick={handleDelete} loading={deleteMutation.isPending}>
                  <RiDeleteBinLine className="mr-1" /> Delete
                </Button>
              </>
            )}
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                <input type="text" name="slug" value={formData.slug} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input type="text" name="category" value={formData.category} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
                <input type="text" name="tags" value={formData.tags} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
                <textarea name="excerpt" value={formData.excerpt} onChange={handleChange} rows="2" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                <textarea name="content" value={formData.content} onChange={handleChange} rows="6" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meta Title</label>
                <input type="text" name="metaTitle" value={formData.metaTitle} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meta Description</label>
                <input type="text" name="metaDescription" value={formData.metaDescription} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" loading={updateMutation.isPending}>Save Changes</Button>
              <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <DetailRow label="Excerpt" value={data.excerpt} />
            <DetailRow label="Content" value={data.content} isCode />
            <DetailRow label="Meta Title" value={data.metaTitle} />
            <DetailRow label="Meta Description" value={data.metaDescription} />
            <p className="text-sm text-gray-500">Created at: {new Date(data.createdAt).toLocaleString()}</p>
          </div>
        )}
      </Card>
    </div>
  );
}

function DetailRow({ label, value, isCode }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
      {isCode ? (
        <pre className="bg-gray-900 text-gray-100 rounded-xl p-4 text-sm overflow-x-auto whitespace-pre-wrap">{value}</pre>
      ) : (
        <p className="text-gray-900 whitespace-pre-wrap">{value}</p>
      )}
    </div>
  );
}
