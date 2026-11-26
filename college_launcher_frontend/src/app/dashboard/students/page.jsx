"use client";

import toast from 'react-hot-toast'
import React, { useState } from "react";
import StudentList from "@/feature/student/components/StudentList";
import StudentStats from "@/feature/student/components/StudentStats";
import StudentFormModal from "@/feature/student/components/StudentFormModal";
import Button from "@/shared/components/ui/Button";
import { RiAddLine, RiDownloadLine } from "react-icons/ri";
import { useTableParams } from "@/shared/hooks/useTableParams";
import { useExportStudents } from "@/feature/student/hooks/useStudent";

const StudentsPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const { params } = useTableParams();
  const exportMutation = useExportStudents();

  const handleEdit = (student) => {
    setSelectedStudent(student);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedStudent(null);
  };

   const handleExport = async () => {
     try {
       setIsExporting(true);
       const blob = await exportMutation.mutateAsync(params);
       
       const url = window.URL.createObjectURL(blob);
       const link = document.createElement('a');
       link.href = url;
       link.setAttribute('download', `students_export_${new Date().getTime()}.csv`);
       document.body.appendChild(link);
       link.click();
       link.remove();
     } catch (error) {
       console.error("Export failed", error);
       toast.error("Failed to export students. Please try again.");
     } finally {
       setIsExporting(false);
     }
   };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Student Management</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Manage student profiles and preferences.</p>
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

      <StudentStats />

      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <StudentList onEdit={handleEdit} />
      </div>

      <StudentFormModal 
        isOpen={isModalOpen} 
        onClose={handleClose} 
        initialData={selectedStudent}
      />
    </div>
  );
};

export default StudentsPage;