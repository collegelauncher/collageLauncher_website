"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useUpdateApplicationStatus, useAssignCounselorToApplication } from "../hooks/useApplication";
import { useCounselors } from "@/feature/counselor/hooks/useCounselor";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import { RiCloseLine, RiFileList3Line } from "react-icons/ri";

const applicationSchema = z.object({
  status: z.string().min(1, "Status is required"),
  counselorId: z.string().optional()
});

const ApplicationFormModal = ({ isOpen, onClose, initialData = null }) => {
  const updateStatusMutation = useUpdateApplicationStatus();
  const assignCounselorMutation = useAssignCounselorToApplication();
  
  const { data: counselorsData } = useCounselors({ limit: 100 });
  const counselors = counselorsData?.data || [];

  const { register, handleSubmit, setValue, reset } = useForm({
    resolver: zodResolver(applicationSchema)
  });

  useEffect(() => {
    if (initialData) {
      setValue("status", initialData.status);
      const currentCounselor =
        initialData.assignedCounselor?._id ||
        (typeof initialData.assignedCounselor === "string" ? initialData.assignedCounselor : "") ||
        initialData.assignedCounselorId ||
        "";
      setValue("counselorId", currentCounselor);
    } else {
      reset({});
    }
  }, [initialData, setValue, reset]);

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      if (data.status !== initialData.status) {
        await updateStatusMutation.mutateAsync({ id: initialData._id, data: { status: data.status } });
      }
      const currentCounselor =
        initialData.assignedCounselor?._id ||
        (typeof initialData.assignedCounselor === "string" ? initialData.assignedCounselor : "") ||
        initialData.assignedCounselorId ||
        "";
      if (data.counselorId !== currentCounselor) {
        await assignCounselorMutation.mutateAsync({ id: initialData._id, counselorId: data.counselorId });
      }
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm animate-in fade-in">
      <Card className="w-full max-w-lg p-0 overflow-hidden shadow-2xl border-none bg-white rounded-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">Application Details</h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              Course: <span className="text-gray-900 font-semibold">{initialData?.course}</span> at {initialData?.collegeId?.name}
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 bg-gray-50/30 space-y-5">
          {/* Info Section */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3 shadow-sm text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500 font-semibold">Student Name:</span>
              <span className="text-gray-900 font-bold">{initialData?.studentId?.name || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 font-semibold">Student Email:</span>
              <span className="text-gray-900 font-mono font-medium">{initialData?.studentId?.email || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 font-semibold">Payment Status:</span>
              <span className="capitalize font-bold text-emerald-600">{initialData?.paymentStatus || "pending"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 font-semibold">Application Fee:</span>
              <span className="font-bold text-gray-900">₹{(initialData?.applicationFee || 0).toLocaleString()}</span>
            </div>
            {initialData?.documents && initialData.documents.length > 0 && (
              <div className="pt-2 border-t border-gray-100">
                <span className="text-gray-500 font-semibold block mb-1.5">Submitted Documents:</span>
                <div className="flex flex-wrap gap-2">
                  {initialData.documents.map((doc, idx) => (
                    <a
                      key={idx}
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 text-xs transition-all font-semibold border border-gray-200"
                    >
                      <RiFileList3Line className="text-gray-500 text-sm" />
                      <span>Doc #{idx + 1}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 block">Application Status</label>
              <select {...register("status")} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all">
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="admitted">Admitted</option>
                <option value="enrolled">Enrolled</option>
                <option value="completed">Completed</option>
                <option value="withdrawn">Withdrawn</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 block">Assign Counselor</label>
              <select {...register("counselorId")} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all">
                <option value="">Unassigned</option>
                {counselors.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.userId?.name || c.name} ({c.specialization || "General"})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={updateStatusMutation.isPending || assignCounselorMutation.isPending}
              className="flex-1 rounded-xl shadow-lg shadow-primary-200/50"
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default ApplicationFormModal;
