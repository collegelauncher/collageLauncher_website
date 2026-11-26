"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import CollegeList from "@/feature/college/components/CollegeList";
import CollegeStats from "@/feature/college/components/CollegeStats";
import CollegeFormModal from "@/feature/college/components/CollegeFormModal";
import Button from "@/shared/components/ui/Button";
import { exportColleges } from "@/feature/college/api/college.service";
import { RiAddLine, RiDownloadLine } from "react-icons/ri";

const CollegesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleEdit = (college) => {
    setSelectedCollege(college);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedCollege(null);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedCollege(null);
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await exportColleges();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `colleges_export_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Colleges exported successfully!");
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to export colleges. Please try again."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">College Management</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Manage colleges, courses, and verification status.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="w-auto flex items-center gap-2"
            onClick={handleExport}
            loading={isExporting}
          >
            <RiDownloadLine /> Export CSV
          </Button>
          <Button
            className="w-auto flex items-center gap-2 shadow-lg shadow-blue-100"
            onClick={handleAdd}
          >
            <RiAddLine /> Add College
          </Button>
        </div>
      </div>

      <CollegeStats />

      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <CollegeList onEdit={handleEdit} />
      </div>

      <CollegeFormModal 
        isOpen={isModalOpen} 
        onClose={handleClose} 
        initialData={selectedCollege}
      />
    </div>
  );
};

export default CollegesPage;