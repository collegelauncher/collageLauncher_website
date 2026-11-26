"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createUserSchema, editUserSchema } from "../schema/userSchema";
import { useCreateUser, useUpdateUser } from "../hooks/useUser";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import {
  RiCloseLine,
  RiUserLine,
  RiMailLine,
  RiPhoneLine,
  RiLockPasswordLine,
} from "react-icons/ri";

const ROLE_OPTIONS = [
  { value: "student", label: "Student" },
  { value: "college", label: "College" },
  { value: "agent", label: "Agent" },
  { value: "counselor", label: "Counselor" },
  { value: "finance", label: "Finance" },
  { value: "admin", label: "Admin" },
  { value: "super_admin", label: "Super Admin" },
];

const UserFormModal = ({ isOpen, onClose, initialData = null }) => {
  const isEdit = !!initialData;
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(isEdit ? editUserSchema : createUserSchema),
    defaultValues: isEdit
      ? {
          name: initialData.name || "",
          email: initialData.email || "",
          phone: initialData.phone || "",
          role: initialData.role || "student",
          isActive: initialData.isActive ?? true,
          isVerified: initialData.isVerified ?? false,
        }
      : {
          name: "",
          email: "",
          phone: "",
          password: "",
          role: "student",
          isActive: true,
          isVerified: false,
        },
  });

  // Populate form when editing
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({
          name: initialData.name || "",
          email: initialData.email || "",
          phone: initialData.phone || "",
          role: initialData.role || "student",
          isActive: initialData.isActive ?? true,
          isVerified: initialData.isVerified ?? false,
        });
      } else {
        reset({
          name: "",
          email: "",
          phone: "",
          password: "",
          role: "student",
          isActive: true,
          isVerified: false,
        });
      }
    }
  }, [isOpen, initialData, reset]);

  if (!isOpen) return null;

  const isPending = isEdit ? updateMutation.isPending : createMutation.isPending;

  const onSubmit = (data) => {
    if (isEdit) {
      updateMutation.mutate(
        { id: initialData._id, data },
        { onSuccess: onClose }
      );
    } else {
      createMutation.mutate(data, { onSuccess: onClose });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-lg p-0 overflow-hidden shadow-2xl border-none">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              {isEdit ? "Edit User" : "Add New User"}
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              {isEdit
                ? `Updating profile for ${initialData.name}`
                : "Create a new platform member"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            type="button"
          >
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="p-6 bg-gray-50/30 space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Full Name"
              placeholder="John Doe"
              icon={RiUserLine}
              error={errors.name?.message}
              {...register("name")}
            />
            <div className="space-y-1.5">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                System Role
              </label>
              <select
                {...register("role")}
                className="w-full bg-white border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none text-sm"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.role && (
                <p className="mt-1.5 text-sm font-medium text-red-500">
                  {errors.role.message}
                </p>
              )}
            </div>
          </div>

          <Input
            label="Email Address"
            placeholder="john@example.com"
            icon={RiMailLine}
            error={errors.email?.message}
            {...register("email")}
            readOnly={isEdit}
            className={isEdit ? "bg-gray-50 text-gray-500 cursor-not-allowed border-gray-200" : ""}
          />

          <Input
            label="Phone Number"
            placeholder="9876543210"
            icon={RiPhoneLine}
            error={errors.phone?.message}
            {...register("phone")}
          />

          {!isEdit && (
            <Input
              label="Password"
              type="password"
              placeholder="Min. 6 characters"
              icon={RiLockPasswordLine}
              error={errors.password?.message}
              {...register("password")}
            />
          )}

          <div className="flex gap-6 py-2">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                {...register("isActive")}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">
                Active Account
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                {...register("isVerified")}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">
                Email Verified
              </span>
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={isPending}
              className="flex-1 shadow-lg shadow-blue-100"
            >
              {isEdit ? "Save Changes" : "Create User"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default UserFormModal;
