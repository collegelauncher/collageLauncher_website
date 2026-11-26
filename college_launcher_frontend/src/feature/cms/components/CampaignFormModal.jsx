"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import Card from "@/shared/components/ui/Card";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import { RiCloseLine, RiSaveLine } from "react-icons/ri";

const CampaignFormModal = ({ isOpen, onClose, initialData = null, onSubmit, loading = false }) => {
  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm();

  useEffect(() => {
    if (initialData) {
      setValue("name", initialData.name || "");
      setValue("type", initialData.type || "email");
      setValue("title", initialData.title || "");
      setValue("message", initialData.message || "");
      setValue("targetAudience", initialData.targetAudience || "all");
      setValue("scheduledAt", initialData.scheduledAt?.split('T')[0] || "");
      setValue("budget", initialData.budget || 0);
      setValue("status", initialData.status || "inactive");
    } else {
      reset({});
    }
  }, [initialData, setValue, reset]);

  if (!isOpen) return null;

  const handleFormSubmit = (data) => {
    const payload = {
      name: data.name,
      type: data.type,
      title: data.title,
      message: data.message,
      targetAudience: data.targetAudience,
      scheduledAt: data.scheduledAt,
      budget: parseFloat(data.budget) || 0,
      status: data.status
    };
    onSubmit(payload, initialData?.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-2xl p-0 overflow-hidden shadow-2xl border-none max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-xl font-black text-gray-900">{initialData ? "Edit Campaign" : "Create Campaign"}</h2>
            <p className="text-xs text-gray-500 font-medium mt-1">Fill in the campaign details</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-y-auto p-6 bg-gray-50/30 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Name" placeholder="Campaign name" required {...register("name", { required: true })} />
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 block">Type</label>
              <select {...register("type")} className="w-full bg-white border border-gray-300 rounded-md px-3 py-2">
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="push">Push</option>
                <option value="banner">Banner</option>
              </select>
            </div>
          </div>

          <Input label="Title" placeholder="Campaign title" required {...register("title", { required: true })} />

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 block">Message</label>
            <textarea 
              {...register("message")}
              rows={4}
              placeholder="Campaign message..."
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 block">Target Audience</label>
              <select {...register("targetAudience")} className="w-full bg-white border border-gray-300 rounded-md px-3 py-2">
                <option value="all">All Users</option>
                <option value="students">Students</option>
                <option value="agents">Agents</option>
                <option value="counselors">Counselors</option>
              </select>
            </div>
            <Input label="Scheduled Date" type="date" {...register("scheduledAt")} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Budget (₹)" type="number" placeholder="50000" {...register("budget")} />
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 block">Status</label>
              <select {...register("status")} className="w-full bg-white border border-gray-300 rounded-md px-3 py-2">
                <option value="inactive">Inactive</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
              </select>
            </div>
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

export default CampaignFormModal;