"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { useAssignStudentsToCounselor } from "../hooks/useCounselor";
import { useStudents } from "@/feature/student/hooks/useStudent";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import { RiCloseLine, RiUserAddLine, RiLoader4Line } from "react-icons/ri";

const AssignStudentsModal = ({ isOpen, counselor, onClose }) => {
  const [selectedIds, setSelectedIds] = useState([]);
  const assignMutation = useAssignStudentsToCounselor();
  const { data, isLoading } = useStudents({ limit: 100 });

  const students = data?.data || [];

  if (!isOpen || !counselor) return null;

  const toggleStudent = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      toast.error("Select at least one student.");
      return;
    }
    assignMutation.mutate(
      { id: counselor._id, studentIds: selectedIds },
      {
        onSuccess: () => {
          toast.success(
            `${selectedIds.length} student(s) assigned successfully!`
          );
          setSelectedIds([]);
          onClose();
        },
        onError: (error) => {
          toast.error(
            error?.response?.data?.message || "Failed to assign students."
          );
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-lg p-0 overflow-hidden shadow-2xl border-none max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white shrink-0">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              Assign Students
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              To counselor:{" "}
              <span className="font-semibold text-gray-700">{counselor.name}</span>
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedIds([]);
              onClose();
            }}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            type="button"
          >
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="overflow-y-auto flex-1 p-4 bg-gray-50/30 space-y-2">
            {isLoading && (
              <div className="flex justify-center py-12 text-gray-400">
                <RiLoader4Line className="text-2xl animate-spin" />
              </div>
            )}
            {!isLoading && students.length === 0 && (
              <p className="text-center text-sm text-gray-500 py-8">
                No students found.
              </p>
            )}
            {!isLoading &&
              students.map((student) => {
                const id = student._id;
                const name =
                  student.userId?.name || student.name || "Unknown";
                const email = student.userId?.email || "";
                return (
                  <label
                    key={id}
                    className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 cursor-pointer hover:border-primary-200 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(id)}
                      onChange={() => toggleStudent(id)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {name}
                      </p>
                      {email && (
                        <p className="text-xs text-gray-500 truncate">{email}</p>
                      )}
                    </div>
                  </label>
                );
              })}
          </div>

          <div className="p-4 border-t border-gray-100 bg-white flex gap-3 shrink-0">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setSelectedIds([]);
                onClose();
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={assignMutation.isPending}
              className="flex-1 flex items-center justify-center gap-2"
            >
              <RiUserAddLine />
              Assign ({selectedIds.length})
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AssignStudentsModal;
