"use client";

import React, { useState, useMemo } from "react";
import toast from "react-hot-toast";
import { useCounselors } from "@/feature/counselor/hooks/useCounselor";
import { useAssignCounselor } from "../hooks/useStudent";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import Input from "@/shared/components/ui/Input";
import {
  RiCloseLine,
  RiUserFollowLine,
  RiLoader4Line,
  RiSearchLine,
  RiUserLine,
} from "react-icons/ri";

const AssignCounselorModal = ({ isOpen, student, onClose }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCounselorId, setSelectedCounselorId] = useState(null);

  const assignMutation = useAssignCounselor();
  const { data, isLoading, isError } = useCounselors({ limit: 100 });

  const counselors = data?.data || [];

  const filteredCounselors = useMemo(() => {
    if (!searchTerm.trim()) return counselors;
    const term = searchTerm.toLowerCase();
    return counselors.filter(
      (c) =>
        c.name?.toLowerCase().includes(term) ||
        c.email?.toLowerCase().includes(term)
    );
  }, [counselors, searchTerm]);

  if (!isOpen || !student) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedCounselorId) {
      toast.error("Please select a counselor.");
      return;
    }
    assignMutation.mutate(
      { id: student._id, counselorId: selectedCounselorId },
      {
        onSuccess: () => {
          toast.success(`Counselor assigned successfully!`);
          setSelectedCounselorId(null);
          setSearchTerm("");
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

  const studentName = student.userId?.name || student.name || "Student";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-lg p-0 overflow-hidden shadow-2xl border-none h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white shrink-0">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              Assign Counselor
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              Select counselor for student:{" "}
              <span className="font-semibold text-gray-700">{studentName}</span>
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedCounselorId(null);
              setSearchTerm("");
              onClose();
            }}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            type="button"
          >
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        {/* Search Toolbar */}
        <div className="px-6 py-3 border-b border-gray-50 bg-gray-50/50 shrink-0">
          <div className="relative">
            <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search counselors by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            />
          </div>
        </div>

        {/* Counselors List */}
        <div className="overflow-y-auto flex-1 p-6 space-y-2 bg-gray-50/30">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <RiLoader4Line className="text-3xl animate-spin mb-2" />
              <p className="text-sm font-medium">Loading counselors...</p>
            </div>
          )}

          {isError && (
            <p className="text-center text-sm text-red-600 py-12 font-medium">
              Failed to load counselors list. Please try again.
            </p>
          )}

          {!isLoading && !isError && filteredCounselors.length === 0 && (
            <p className="text-center text-sm text-gray-500 py-12">
              No counselors found.
            </p>
          )}

          {!isLoading && !isError && filteredCounselors.length > 0 && (
            <div className="space-y-2">
              {filteredCounselors.map((counselor) => {
                const isSelected = selectedCounselorId === counselor._id;
                return (
                  <div
                    key={counselor._id}
                    onClick={() => setSelectedCounselorId(counselor._id)}
                    className={`flex items-center gap-3 p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "border-primary-500 bg-primary-50/30 ring-2 ring-primary-500/10 shadow-sm"
                        : "border-gray-100 bg-white hover:border-gray-200"
                    }`}
                  >
                    {/* Circle Radio Input Indicator */}
                    <div
                      className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                        isSelected ? "border-primary-600 bg-primary-600" : "border-gray-300"
                      }`}
                    >
                      {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white"></div>}
                    </div>

                    {/* Counselor Info */}
                    <div className="h-10 w-10 rounded-lg bg-gray-50 flex items-center justify-center border border-gray-200 shrink-0 text-gray-400">
                      <RiUserLine className="text-lg" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {counselor.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {counselor.email}
                      </p>
                    </div>

                    {/* Meta tag */}
                    {counselor.specialization && (
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-600 shrink-0">
                        {counselor.specialization}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-white flex gap-3 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSelectedCounselorId(null);
              setSearchTerm("");
              onClose();
            }}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            loading={assignMutation.isPending}
            className="flex-1 flex items-center justify-center gap-2"
          >
            <RiUserFollowLine />
            Assign Counselor
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default AssignCounselorModal;
