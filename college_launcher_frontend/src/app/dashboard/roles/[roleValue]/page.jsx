"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useMemo, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as roleService from "@/feature/role/api/role.service";
import { usePermissions } from "@/feature/role/hooks/useRole";
import PermissionSelector from "@/feature/role/components/PermissionSelector";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";

import { RiArrowLeftLine, RiCheckLine, RiCloseLine } from "react-icons/ri";

export default function RoleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const roleValue = params.roleValue;
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const {
    data: role,
    isLoading: isRoleLoading,
    error: roleError
  } = useQuery({
    queryKey: ["role", roleValue],
    queryFn: () => roleService.getRoleByValue(roleValue),
    enabled: !!roleValue
  });

  const { data: permissionsData, isLoading: isPermissionsLoading } = usePermissions();

  const [formData, setFormData] = useState({
    description: "",
    permissions: []
  });

  useEffect(() => {
    if (role) {
      setFormData({
        description: role.description || "",
        permissions: role.permissions?.map(p => typeof p === 'string' ? p : (p.value || p)) || []
      });
    }
  }, [role, isEditing]);

  const updateRoleMutation = useMutation({
    mutationFn: ({ value, data }) => roleService.updateRole(value, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["role", roleValue] });
    }
  });

  const updateRolePermissionsMutation = useMutation({
    mutationFn: ({ value, permissions }) => roleService.updateRolePermissions(value, permissions),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["role", roleValue] });
    }
  });

  const handleUpdateRole = async (e) => {
    e.preventDefault();
    try {
      await updateRoleMutation.mutateAsync({
        value: roleValue,
        data: { description: formData.description }
      });
      await updateRolePermissionsMutation.mutateAsync({
        value: roleValue,
        permissions: formData.permissions
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating role:", error);
    }
  };

  if (isRoleLoading || isPermissionsLoading) {
    return <div className="flex h-[200px] items-center justify-center">Loading...</div>;
  }

  if (roleError || !role) {
    return <div className="flex h-[200px] items-center justify-center">Role not found</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
          <RiArrowLeftLine className="text-lg" />
          Back
        </button>
        <h1 className="text-2xl font-bold text-gray-900 flex-1">{role.name}</h1>
        {!isEditing && (
          <Button size="sm" onClick={() => setIsEditing(true)}>
            <RiCheckLine className="mr-1" /> Edit
          </Button>
        )}
      </div>

      <Card className="p-6">
        {!isEditing ? (
          <div className="space-y-6">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Role Value</p>
              <code className="px-2 py-1 bg-gray-100 rounded text-xs font-bold text-gray-600">{role.value}</code>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Description</p>
              <p className="text-base text-gray-700">{role.description || "N/A"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">Permissions</p>
              {role.permissions?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {role.permissions.map(p => (
                    <span key={typeof p === 'string' ? p : p.value} className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-800 text-xs font-semibold rounded-lg border border-blue-100">
                      {typeof p === 'string' ? p : (p.name || p.value)}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="italic text-gray-400">No permissions assigned</span>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpdateRole} className="space-y-6">
            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block">Role Name</label>
              <Input value={role.name} disabled helperText="System roles cannot be renamed" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block">Description</label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block">Permissions</label>
              <PermissionSelector
                selectedPermissions={formData.permissions}
                onChange={(permissions) => setFormData({ ...formData, permissions })}
              />
            </div>
            <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
              <Button type="submit" variant="primary" loading={updateRoleMutation.isPending || updateRolePermissionsMutation.isPending}>
                <RiCheckLine className="mr-1" /> Save Changes
              </Button>
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                <RiCloseLine className="mr-1" /> Cancel
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
