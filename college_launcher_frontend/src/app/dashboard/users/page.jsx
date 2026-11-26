"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import UserList from "@/feature/user/components/UserList";
import UserStats from "@/feature/user/components/UserStats";
import UserFormModal from "@/feature/user/components/UserFormModal";
import Button from "@/shared/components/ui/Button";
import { useTableParams } from "@/shared/hooks/useTableParams";
import { exportUsers } from "@/feature/user/api/user.service";
import { RiUserAddLine, RiDownloadLine } from "react-icons/ri";

const ROLE_OPTIONS = [
  { value: "", label: "All Roles" },
  { value: "student", label: "Student" },
  { value: "college", label: "College" },
  { value: "agent", label: "Agent" },
  { value: "counselor", label: "Counselor" },
  { value: "finance", label: "Finance" },
  { value: "admin", label: "Admin" },
  { value: "super_admin", label: "Super Admin" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "blocked", label: "Blocked" },
];

const UsersPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const { params, queryParams, handleSearch, handleFilter, handlePageChange } =
    useTableParams({
      role: "",
      status: "",
      sortOrder: "desc",
    });

  const handleEdit = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await exportUsers({
        role: params.role,
        status: params.status,
      });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `users_export_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Users exported successfully!");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to export users. Please try again."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            User Management
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Manage platform members, roles, and account status.
          </p>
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
            <RiUserAddLine /> Add User
          </Button>
        </div>
      </div>

      {/* Stats */}
      <UserStats />

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={params.role || ""}
          onChange={(e) => handleFilter("role", e.target.value)}
          className="bg-white border border-gray-200 text-gray-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
        >
          {ROLE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={params.status || ""}
          onChange={(e) => handleFilter("status", e.target.value)}
          className="bg-white border border-gray-200 text-gray-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <UserList
          onEdit={handleEdit}
          tableParams={{ params, queryParams, handleSearch, handleFilter, handlePageChange }}
        />
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <UserFormModal
          isOpen={isModalOpen}
          onClose={handleClose}
          initialData={selectedUser}
        />
      )}
    </div>
  );
};

export default UsersPage;
