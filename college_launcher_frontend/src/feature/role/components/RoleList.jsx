"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRoles, useDeleteRole } from "../hooks/useRole";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import { RiShieldKeyholeLine, RiLoader4Line, RiLock2Line } from "react-icons/ri";

const RoleList = ({ onEdit }) => {
  const { params, queryParams, handlePageChange } = useTableParams({ limit: 10 });
   
  const { data: rolesData, isLoading } = useRoles(queryParams);
  const deleteMutation = useDeleteRole();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  // Handle both array and paginated response formats
  const roles = Array.isArray(rolesData) ? rolesData : (rolesData?.data || []);
  const pagination = rolesData?.pagination || { total: roles.length, totalPages: 1 };

  const columns = [
    {
      key: "name",
      label: "Role Name",
      render: (role) => (
        <Link href={`/dashboard/roles/${role.value}`} className="flex items-center gap-3 hover:opacity-75 transition-opacity">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center text-blue-600 border border-blue-200">
            <RiShieldKeyholeLine className="text-xl" />
          </div>
          <div>
            <p className="font-semibold text-primary-600 text-sm hover:underline">{role.name}</p>
            <p className="text-xs text-gray-500 font-medium max-w-[200px] truncate">{role.description || 'No description'}</p>
          </div>
        </Link>
      )
    },
    {
      key: "value",
      label: "Value",
      render: (role) => (
        <code className="px-2 py-1 bg-gray-100 rounded text-xs font-bold text-gray-600">
          {role.value}
        </code>
      )
    },
    {
      key: "permissions",
      label: "Permissions",
      render: (role) => {
        const permCount = role.permissions?.length || 0;
        const hasAll = role.permissions?.includes('*');
        
        return (
          <div className="flex items-center gap-2">
            {hasAll ? (
              <span className="px-2 py-1 bg-yellow-50 text-yellow-700 text-xs font-bold rounded border border-yellow-200">
                Full Access (*)
              </span>
            ) : (
              <>
                <span className="px-2.5 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg border border-blue-100">
                  {permCount} permissions
                </span>
                {role.permissions?.slice(0, 2).map((p, i) => (
                  <span key={i} className="px-1.5 py-0.5 bg-gray-50 text-gray-500 text-xs font-medium rounded border border-gray-100">
                    {p}
                  </span>
                ))}
                {permCount > 2 && (
                  <span className="text-xs font-semibold text-blue-600">+{permCount - 2} more</span>
                )}
              </>
            )}
          </div>
        );
      }
    },
    {
      key: "isActive",
      label: "Status",
      render: (role) => (
        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border ${role.isActive ? 'bg-green-50 text-green-600 border-green-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
          {role.isActive ? 'Active' : 'Disabled'}
        </span>
      )
    },
    {
      key: "actions",
      label: "Actions",
      render: (role) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(role);
            }}
          >
            Edit
          </Button>
          {role.isSystem ? (
            <RiLock2Line className="text-gray-300 text-lg" title="System Role (Locked)" />
          ) : (
            <Button
              size="sm"
              variant="danger"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedRole(role);
                setIsDeleteModalOpen(true);
              }}
            >
              Delete
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm">
      {isLoading && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex items-center justify-center">
          <RiLoader4Line className="animate-spin text-primary-600 text-3xl" />
        </div>
      )}

      <DataTable
        data={roles}
        columns={columns}
        isLoading={false}
        totalItems={pagination.total}
        totalPages={pagination.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        onPageChange={handlePageChange}
        emptyMessage="No roles found. Create your first role to get started."
        tableId="roles"
        showDetailPanel={false}
      />
      
      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Role"
        message={`Are you sure you want to delete the ${selectedRole?.name || ''} role?`}
        confirmLabel="Delete"
        confirmVariant="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          deleteMutation.mutate(selectedRole?.value);
          setIsDeleteModalOpen(false);
          setSelectedRole(null);
        }}
        onCancel={() => {
          setIsDeleteModalOpen(false);
          setSelectedRole(null);
        }}
      />
    </div>
  );
};

export default RoleList;
