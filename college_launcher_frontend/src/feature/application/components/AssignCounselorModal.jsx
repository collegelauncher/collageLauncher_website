"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAssignCounselorToApplication } from "../hooks/useApplication";
import { useCounselors } from "@/feature/counselor/hooks/useCounselor";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import { RiCloseLine, RiUserFollowLine } from "react-icons/ri";

const AssignCounselorModal = ({ isOpen, application, onClose }) => {
  const [counselorId, setCounselorId] = useState("");
  const assignMutation = useAssignCounselorToApplication();
  const { data: counselorsData, isLoading } = useCounselors({ limit: 100 });

  const counselors = counselorsData?.data || [];

  useEffect(() => {
    if (application) {
      const current =
        application.assignedCounselor?._id ||
        (typeof application.assignedCounselor === "string" ? application.assignedCounselor : "") ||
        application.counselorId?._id ||
        (typeof application.counselorId === "string" ? application.counselorId : "") ||
        application.assignedCounselorId ||
        "";
      setCounselorId(current ? String(current) : "");
    }
  }, [application]);

  if (!isOpen || !application) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!counselorId) {
      toast.error("Please select a counselor.");
      return;
    }
    assignMutation.mutate(
      { id: application._id, counselorId },
      {
        onSuccess: () => {
          toast.success("Counselor assigned successfully!");
          onClose();
        },
        onError: (error) => {
          toast.error(
            error?.response?.data?.message || "Failed to assign counselor."
          );
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-md p-0 overflow-hidden shadow-2xl border-none">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              Assign Counselor
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              {application.course} — {application.studentId?.name || "Student"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            type="button"
          >
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 bg-gray-50/30 space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700 block">
              Select Counselor
            </label>
            <select
              value={counselorId}
              onChange={(e) => setCounselorId(e.target.value)}
              disabled={isLoading}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              <option value="">Choose counselor...</option>
              {counselors.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} {c.specialization ? `(${c.specialization})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={assignMutation.isPending}
              className="flex-1 flex items-center justify-center gap-2"
            >
              <RiUserFollowLine /> Assign
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AssignCounselorModal;
