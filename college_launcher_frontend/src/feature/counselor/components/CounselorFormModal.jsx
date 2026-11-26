"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateCounselor, useUpdateCounselor } from "../hooks/useCounselor";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import { RiCloseLine, RiUserLine, RiMailLine, RiPhoneLine } from "react-icons/ri";

const counselorSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(10, "Invalid phone"),
  password: z.string().min(6, "Min 6 characters").optional().or(z.literal("")),
  region: z.string().optional(),
  specialization: z.string().optional(),
  experience: z.number().optional()
});

const CounselorFormModal = ({ isOpen, onClose, initialData = null }) => {
  const createMutation = useCreateCounselor();
  const updateMutation = useUpdateCounselor();

  const isEdit = !!initialData;

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: zodResolver(counselorSchema),
    defaultValues: {
      experience: 0
    }
  });

  useEffect(() => {
    if (initialData) {
      setValue("name", initialData.name);
      setValue("email", initialData.email);
      setValue("phone", initialData.phone);
      setValue("region", initialData.region);
      setValue("specialization", initialData.specialization);
      setValue("experience", initialData.experience || 0);
    } else {
      reset({
        name: "",
        email: "",
        phone: "",
        password: "",
        region: "",
        specialization: "",
        experience: 0
      });
    }
  }, [initialData, setValue, reset]);

  if (!isOpen) return null;

  const onSubmit = (data) => {
    if (isEdit) {
      const payload = { ...data };
      if (!payload.password) delete payload.password;

      updateMutation.mutate({ id: initialData._id, data: payload }, {
        onSuccess: () => onClose()
      });
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          reset();
          onClose();
        }
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm animate-in fade-in duration-300">
      <Card className="w-full max-w-lg p-0 overflow-hidden shadow-2xl border-none">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">{isEdit ? "Edit Counselor" : "Add New Counselor"}</h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              {isEdit ? `Updating profile for ${initialData.name}` : "Create a new counselor"}
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 bg-gray-50/30 space-y-4">
          <Input
            label="Full Name"
            placeholder="John Doe"
            icon={RiUserLine}
            error={errors.name?.message}
            {...register("name")}
          />

          <Input
            label="Email Address"
            placeholder="john@example.com"
            icon={RiMailLine}
            error={errors.email?.message}
            {...register("email")}
            disabled={isEdit}
          />

          <Input
            label="Phone Number"
            placeholder="+919876543210"
            icon={RiPhoneLine}
            error={errors.phone?.message}
            {...register("phone")}
          />

          {!isEdit && (
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register("password")}
            />
          )}

          <Input
            label="Region"
            placeholder="North India"
            error={errors.region?.message}
            {...register("region")}
          />

          <Input
            label="Specialization"
            placeholder="Engineering, Medical"
            error={errors.specialization?.message}
            {...register("specialization")}
          />

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" loading={isEdit ? updateMutation.isPending : createMutation.isPending} className="flex-1 shadow-lg shadow-blue-100">
              {isEdit ? "Save Changes" : "Create Counselor"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CounselorFormModal;