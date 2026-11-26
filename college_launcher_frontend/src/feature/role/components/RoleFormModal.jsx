"use client";

import React, { useState, useEffect } from "react";
import { useCreateRole, useUpdateRole } from "../hooks/useRole";
import PermissionSelector from "./PermissionSelector";
import Modal from "@/shared/components/common/Model";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";

const RoleFormModal = ({ isOpen, onClose, initialData }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createMutation = useCreateRole();
  const updateMutation = useUpdateRole();

  const isEditing = !!initialData;
  const isSystemRole = initialData?.isSystem;

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name || "");
        setDescription(initialData.description || "");
        setSelectedPermissions(initialData.permissions || []);
      } else {
        setName("");
        setDescription("");
        setSelectedPermissions([]);
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const roleData = {
        name,
        description,
        permissions: selectedPermissions
      };

      if (isEditing) {
        await updateMutation.mutateAsync({ 
          value: initialData.value, 
          data: roleData 
        });
      } else {
        await createMutation.mutateAsync(roleData);
      }

      onClose();
    } catch (error) {
      console.error("Error saving role:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePermissionChange = (permissions) => {
    setSelectedPermissions(permissions);
  };

  const modalTitle = isEditing ? "Edit Role" : "Create New Role";
  const submitButtonText = isEditing ? "Update Role" : "Create Role";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={modalTitle} size="lg">
      <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
        <div className="space-y-4">
          <Input
            label="Role Name"
            placeholder="e.g., content_manager"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isSystemRole}
            helperText={isSystemRole ? "System roles cannot be renamed" : "Use snake_case format"}
          />

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this role's purpose..."
              rows={3}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all resize-none hover:border-gray-400"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">
            Permissions
          </h4>
          <PermissionSelector
            selectedPermissions={selectedPermissions}
            onChange={handlePermissionChange}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={isSubmitting || createMutation.isPending || updateMutation.isPending}
            disabled={!name.trim()}
          >
            {submitButtonText}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default RoleFormModal;
