"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import Card from "@/shared/components/ui/Card";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import { RiCloseLine, RiSaveLine } from "react-icons/ri";
import dynamic from "next/dynamic";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

const PageFormModal = ({ isOpen, onClose, initialData = null, onSubmit, loading = false }) => {
  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm();

  useEffect(() => {
    if (initialData) {
      setValue("title", initialData.title || "");
      setValue("slug", initialData.slug || "");
      setValue("content", initialData.content || "");
      setValue("metaTitle", initialData.metaTitle || "");
      setValue("metaDescription", initialData.metaDescription || "");
      setValue("status", initialData.status || "draft");
    } else {
      reset({});
    }
  }, [initialData, setValue, reset]);

  if (!isOpen) return null;

  const handleFormSubmit = (data) => {
    const payload = {
      title: data.title,
      slug: data.slug,
      content: data.content,
      metaTitle: data.metaTitle,
      metaDescription: data.metaDescription,
      status: data.status
    };
    onSubmit(payload, initialData?.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-2xl p-0 overflow-hidden shadow-2xl border-none max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-xl font-black text-gray-900">{initialData ? "Edit Page" : "Create Page"}</h2>
            <p className="text-xs text-gray-500 font-medium mt-1">Fill in the page details</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-y-auto p-6 bg-gray-50/30 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Title" placeholder="Page title" required {...register("title", { required: true })} />
            <Input label="Slug" placeholder="page-slug" required {...register("slug", { required: true })} />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 block">Content</label>
            <div className="prose-editor-container bg-white rounded-md">
              <JoditEditor
                value={initialData?.content || ""}
                config={{
                  readonly: false,
                  height: 300,
                  placeholder: "Write your page HTML/content here..."
                }}
                onBlur={(newContent) => setValue("content", newContent)}
              />
              <input type="hidden" {...register("content")} />
            </div>
          </div>

          <Input label="Meta Title" placeholder="SEO title" {...register("metaTitle")} />

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 block">Meta Description</label>
            <textarea 
              {...register("metaDescription")}
              rows={2}
              placeholder="SEO description..."
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 block">Status</label>
            <select {...register("status")} className="w-full bg-white border border-gray-300 rounded-md px-3 py-2">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="pt-4 flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" loading={loading} className="flex-1 shadow-lg shadow-blue-100">
              <RiSaveLine /> {initialData ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default PageFormModal;