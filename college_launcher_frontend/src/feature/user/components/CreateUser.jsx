"use client";
import React from "react";
import { useCreateUser } from "../hooks/useUser";
import { createUserSchema } from "../schema/userSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";

const ROLE_OPTIONS = [
  { value: "student", label: "Student" },
  { value: "college", label: "College" },
  { value: "agent", label: "Agent" },
  { value: "counselor", label: "Counselor" },
  { value: "finance", label: "Finance" },
  { value: "admin", label: "Admin" },
];

const CreateUser = () => {
  const { mutate, isPending } = useCreateUser();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      role: "student",
      isActive: true,
      isVerified: false,
    },
  });

  const onSubmit = (data) => {
    mutate(data, { onSuccess: () => reset() });
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full Name"
          placeholder="Enter full name"
          {...register("name")}
          error={errors.name?.message}
        />

        <Input
          label="Email"
          placeholder="Enter email"
          {...register("email")}
          error={errors.email?.message}
        />

        <Input
          label="Phone"
          placeholder="Enter phone number"
          {...register("phone")}
          error={errors.phone?.message}
        />

        <Input
          type="password"
          label="Password"
          placeholder="Min. 6 characters"
          {...register("password")}
          error={errors.password?.message}
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-gray-700">Role</label>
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

        <div className="flex gap-6 py-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Active Account</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...register("isVerified")}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Email Verified</span>
          </label>
        </div>

        <Button type="submit" title={isPending ? "Creating..." : "Create User"} />
      </form>
    </div>
  );
};

export default CreateUser;
