"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import DataTable from "@/shared/components/ui/DataTable";
import ExamFormModal from "@/feature/cms/components/ExamFormModal";
import {
  getExams,
  createExam,
  updateExam,
  deleteExam
} from "@/feature/cms/api/cms.service";
import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";
import {
  RiBook2Line,
  RiAddLine,
  RiEditLine,
  RiDeleteBinLine
} from "react-icons/ri";

const ExamsCMSPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const invalidate = useInvalidateQueries();

  const { data: exams, isLoading: examsLoading } = useQuery({
    queryKey: ["cms-exams"],
    queryFn: () => getExams({ page: 1, limit: 50 })
  });

  const createExamMutation = useMutation({
    mutationFn: createExam,
    onSuccess: () => {
      invalidate(["cms-exams"]);
      handleClose();
    }
  });

  const updateExamMutation = useMutation({
    mutationFn: ({ id, data }) => updateExam(id, data),
    onSuccess: () => {
      invalidate(["cms-exams"]);
      handleClose();
    }
  });

  const deleteExamMutation = useMutation({
    mutationFn: deleteExam,
    onSuccess: () => invalidate(["cms-exams"])
  });

  const handleAdd = () => {
    setSelectedItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setSelectedItem(null);
    setIsModalOpen(false);
  };

  const handleSubmit = (data) => {
    if (selectedItem) {
      updateExamMutation.mutate({
        id: selectedItem._id || selectedItem.id,
        data
      });
    } else {
      createExamMutation.mutate(data);
    }
  };

  const examColumns = [
    {
      key: "name",
      label: "Exam",
      render: (exam) => (
        <div>
          <p className="font-semibold text-gray-900">
            {exam.name}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {exam.fullName}
          </p>
        </div>
      )
    },
    {
      key: "category",
      label: "Category",
      render: (exam) => (
        <span className="capitalize text-xs font-semibold bg-gray-100 text-gray-700 px-2.5 py-1 rounded-md">
          {exam.category}
        </span>
      )
    },
    {
      key: "conductingBody",
      label: "Conducting Body",
      render: (exam) => (
        <span className="text-sm text-gray-700">
          {exam.conductingBody}
        </span>
      )
    },
    {
      key: "examLevel",
      label: "Level",
      render: (exam) => (
        <span className="text-sm text-gray-600 font-medium">
          {exam.examLevel}
        </span>
      )
    },
    {
      key: "actions",
      label: "Actions",
      render: (exam) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleEdit(exam)}
            className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition"
          >
            <RiEditLine />
          </button>
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to delete this entrance exam?")) {
                deleteExamMutation.mutate(exam._id || exam.id);
              }
            }}
            className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition"
          >
            <RiDeleteBinLine />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Entrance Exams Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Create, edit, and manage entrance exams displayed on the website.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5 border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <RiBook2Line className="text-2xl" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900">
                {examsLoading ? "..." : exams?.data?.length || 0}
              </p>
              <p className="text-sm text-gray-500">
                Total Exams
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Table */}
      <DataTable
        data={exams?.data || []}
        columns={examColumns}
        isLoading={examsLoading}
        totalItems={exams?.pagination?.total || 0}
        totalPages={exams?.pagination?.totalPages || 1}
        currentPage={1}
        itemsPerPage={50}
        emptyMessage="No entrance exams found"
        tableId="exams"
        searchPlaceholder="Search exams..."
        renderToolbar={() => (
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-gray-900">
              Exams List
            </h2>
            <div className="flex gap-3">
              <Button onClick={handleAdd} className="bg-primary-600 hover:bg-primary-700 text-white">
                <RiAddLine />
                Add Exam
              </Button>
            </div>
          </div>
        )}
      />

      <ExamFormModal
        isOpen={isModalOpen}
        onClose={handleClose}
        initialData={selectedItem}
        onSubmit={handleSubmit}
        loading={createExamMutation.isPending || updateExamMutation.isPending}
      />
    </div>
  );
};

export default ExamsCMSPage;
