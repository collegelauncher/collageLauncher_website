"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Card from "@/shared/components/ui/Card";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import { RiCloseLine, RiSaveLine, RiImageAddLine, RiUpload2Line } from "react-icons/ri";
import dynamic from "next/dynamic";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

const BlogFormModal = ({ isOpen, onClose, initialData = null, onSubmit, loading = false }) => {
  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm();
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const currentImageUrl = watch("featuredImage");

  useEffect(() => {
    if (initialData) {
      setValue("title", initialData.title || "");
      setValue("slug", initialData.slug || "");
      setValue("content", initialData.content || "");
      setValue("excerpt", initialData.excerpt || "");
      setValue("featuredImage", initialData.featuredImage || "");
      setValue("category", initialData.category || "");
      setValue("metaTitle", initialData.metaTitle || "");
      setValue("metaDescription", initialData.metaDescription || "");
      setValue("tags", initialData.tags?.join(", ") || "");
      setValue("status", initialData.status || "draft");
      setImagePreview(initialData.featuredImage || "");
      setSelectedFile(null);
    } else {
      reset({});
      setImagePreview("");
      setSelectedFile(null);
    }
  }, [initialData, setValue, reset]);

  const handleTitleChange = (e) => {
    const titleVal = e.target.value;
    setValue("title", titleVal);
    if (!initialData && titleVal) {
      const generatedSlug = titleVal
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setValue("slug", generatedSlug);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  if (!isOpen) return null;

  const handleFormSubmit = (data) => {
    const tagsArr = data.tags ? data.tags.split(",").map(t => t.trim()).filter(Boolean) : [];

    if (selectedFile) {
      const formData = new FormData();
      formData.append("title", data.title || "");
      formData.append("slug", data.slug || "");
      formData.append("content", data.content || "");
      formData.append("excerpt", data.excerpt || "");
      formData.append("category", data.category || "");
      formData.append("metaTitle", data.metaTitle || "");
      formData.append("metaDescription", data.metaDescription || "");
      formData.append("status", data.status || "draft");
      tagsArr.forEach(t => formData.append("tags", t));
      formData.append("featuredImage", selectedFile);
      onSubmit(formData, initialData?._id || initialData?.id);
    } else {
      const payload = {
        title: data.title,
        slug: data.slug,
        content: data.content,
        excerpt: data.excerpt,
        featuredImage: data.featuredImage,
        category: data.category,
        metaTitle: data.metaTitle,
        metaDescription: data.metaDescription,
        tags: tagsArr,
        status: data.status
      };
      onSubmit(payload, initialData?._id || initialData?.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-3xl p-0 overflow-hidden shadow-2xl border-none max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-xl font-black text-gray-900">{initialData ? "Edit Blog" : "Create Blog"}</h2>
            <p className="text-xs text-gray-500 font-medium mt-1">Fill in the blog details and upload featured image</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-y-auto p-6 bg-gray-50/30 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Title"
              placeholder="Blog title"
              required
              {...register("title", { required: true })}
              onChange={handleTitleChange}
            />
            <Input label="Slug" placeholder="blog-slug" required {...register("slug", { required: true })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Excerpt" placeholder="Short description for preview" {...register("excerpt")} />
            <Input label="Category" placeholder="e.g. Engineering, Admissions, Career Guidance" {...register("category")} />
          </div>

          {/* Featured Image Selection & Preview */}
          <div className="space-y-2 bg-white p-4 rounded-xl border border-gray-200">
            <label className="text-sm font-bold text-gray-800 block">Featured Image</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-lg p-4 cursor-pointer bg-gray-50 hover:bg-blue-50/50 transition">
                  <RiUpload2Line className="text-2xl text-blue-600 mb-1" />
                  <span className="text-xs font-semibold text-gray-700">Choose Image File</span>
                  <span className="text-[10px] text-gray-400 mt-0.5">JPG, PNG, WEBP max 5MB</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
                <div className="text-center text-xs text-gray-400 my-2">— OR enter URL —</div>
                <Input
                  placeholder="https://images.unsplash.com/..."
                  {...register("featuredImage")}
                  onChange={(e) => {
                    setValue("featuredImage", e.target.value);
                    if (!selectedFile) setImagePreview(e.target.value);
                  }}
                />
              </div>

              {/* Preview Box */}
              <div className="flex flex-col items-center justify-center border rounded-lg h-36 bg-gray-100 overflow-hidden relative">
                {imagePreview || currentImageUrl ? (
                  <img
                    src={imagePreview || currentImageUrl}
                    alt="Featured Image Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=250&fit=crop";
                    }}
                  />
                ) : (
                  <div className="text-center p-4 text-gray-400">
                    <RiImageAddLine className="text-3xl mx-auto mb-1 text-gray-300" />
                    <span className="text-xs">No image selected</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Tags (comma separated)" placeholder="Engineering, NIRF, Admissions" {...register("tags")} />
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 block">Status</label>
              <select {...register("status")} className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 block">Blog Content</label>
            <div className="prose-editor-container bg-white rounded-md border border-gray-200">
              <JoditEditor
                value={initialData?.content || ""}
                config={{
                  readonly: false,
                  height: 280,
                  placeholder: "Write your full blog content here..."
                }}
                onBlur={(newContent) => setValue("content", newContent)}
              />
              <input type="hidden" {...register("content")} />
            </div>
          </div>

          <Input label="SEO Meta Title" placeholder="SEO title" {...register("metaTitle")} />

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 block">SEO Meta Description</label>
            <textarea
              {...register("metaDescription")}
              rows={2}
              placeholder="SEO meta description..."
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="pt-4 flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" loading={loading} className="flex-1 shadow-lg shadow-blue-100">
              <RiSaveLine /> {initialData ? "Update Blog" : "Create Blog"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default BlogFormModal;