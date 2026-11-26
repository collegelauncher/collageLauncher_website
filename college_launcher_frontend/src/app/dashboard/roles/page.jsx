"use client";

import React, { useState } from "react";
import RoleList from "@/feature/role/components/RoleList";
import RoleFormModal from "@/feature/role/components/RoleFormModal";
import Button from "@/shared/components/ui/Button";
import { RiShieldLine, RiSettingsLine, RiLoader4Line, RiErrorWarningLine } from "react-icons/ri";

const RolesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  const handleEdit = (role) => {
    setSelectedRole(role);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setSelectedRole(null);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedRole(null);
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
            <RiShieldLine className="text-primary-600" />
            Roles & Permissions
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Define system access levels and map security permissions to user roles.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            className="w-auto flex items-center gap-2 shadow-lg shadow-primary-200/50"
            onClick={handleCreate}
          >
            <RiSettingsLine className="text-base" />
            Create New Role
          </Button>
        </div>
      </div>

      {/* Main List Section */}
      <RoleList onEdit={handleEdit} />

      {/* Role Management Modal */}
      <RoleFormModal
        isOpen={isModalOpen}
        onClose={handleClose}
        initialData={selectedRole}
      />
    </div>
  );
};

export default RolesPage;
