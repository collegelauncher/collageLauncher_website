"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ApplicationList from "@/feature/application/components/ApplicationList";
import ApplicationStats from "@/feature/application/components/ApplicationStats";
import Button from "@/shared/components/ui/Button";
import { exportApplications } from "@/feature/application/api/application.service";
import { RiDownloadLine } from "react-icons/ri";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthContext } from "@/provider/AuthContext";
import { useSocket } from "@/hooks/useSocket";

const ApplicationsPage = () => {
  const router = useRouter();
  const [isExporting, setIsExporting] = useState(false);
  const queryClient = useQueryClient();
  const { user } = useAuthContext();
  const { subscribe } = useSocket(user?.id);

  useEffect(() => {
    const unsubscribe = subscribe("application_updated", (data) => {
      console.log("Application updated via Socket:", data);
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["application-stats"] });
    });
    
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [subscribe, queryClient]);

  const handleEdit = (application) => {
    router.push(`/dashboard/applications/${application._id}`);
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await exportApplications();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `applications_export_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Applications exported successfully!");
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to export applications. Please try again."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Application Management</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Manage student applications and admissions.</p>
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
        </div>
      </div>

      <ApplicationStats />

      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <ApplicationList onEdit={handleEdit} />
      </div>
    </div>
  );
};

export default ApplicationsPage;