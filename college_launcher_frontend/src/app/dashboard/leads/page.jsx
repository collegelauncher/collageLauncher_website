"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import LeadList from "@/feature/lead/components/LeadList";
import LeadStats from "@/feature/lead/components/LeadStats";
import Button from "@/shared/components/ui/Button";
import { RiAddLine, RiDownloadLine } from "react-icons/ri";
import LeadFormModal from "@/feature/lead/components/LeadFormModal";
import { useExportLeads } from "@/feature/lead/hooks/useLead";

const LeadsPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const exportMutation = useExportLeads();

  const handleEdit = (lead) => {
    setSelectedLead(lead);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedLead(null);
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
        `leads_export_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Leads exported successfully!");
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to export leads. Please try again."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Lead Management</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Manage leads and conversion pipeline.</p>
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
            onClick={() => {
              setSelectedLead(null);
              setIsModalOpen(true);
            }}
          >
            <RiAddLine /> Add Lead
          </Button>
        </div>
      </div>

      <LeadStats />

      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <LeadList onEdit={handleEdit} />
      </div>

      <LeadFormModal 
        isOpen={isModalOpen} 
        onClose={handleClose} 
        initialData={selectedLead}
      />
    </div>
  );
};

export default LeadsPage;