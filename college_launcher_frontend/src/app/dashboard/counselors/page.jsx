"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import CounselorList from "@/feature/counselor/components/CounselorList";
import CounselorStats from "@/feature/counselor/components/CounselorStats";
import CounselorFormModal from "@/feature/counselor/components/CounselorFormModal";
import Button from "@/shared/components/ui/Button";
import { useExportCounselors } from "@/feature/counselor/hooks/useCounselor";
import { RiUserAddLine, RiDownloadLine } from "react-icons/ri";

const CounselorsPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCounselor, setSelectedCounselor] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const exportMutation = useExportCounselors();

  const handleEdit = (counselor) => {
    setSelectedCounselor(counselor);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedCounselor(null);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedCounselor(null);
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await exportMutation.mutateAsync({});
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `counselors_export_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Counselors exported successfully!");
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to export counselors. Please try again."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Counselor Management</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Manage counselors and assignments.</p>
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
            <RiUserAddLine /> Add Counselor
          </Button>
        </div>
      </div>

      <CounselorStats />

      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <CounselorList onEdit={handleEdit} />
      </div>

      <CounselorFormModal
        isOpen={isModalOpen}
        onClose={handleClose}
        initialData={selectedCounselor}
      />
    </div>
  );
};

export default CounselorsPage;