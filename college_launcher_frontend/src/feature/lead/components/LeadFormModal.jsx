"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import { RiCloseLine, RiUserLine, RiMailLine, RiPhoneLine, RiBuildingLine, RiBookLine } from "react-icons/ri";
import { useCreateLead, useUpdateLead } from "../hooks/useLead";

const leadSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().min(10, "Invalid phone"),
  source: z.enum(["website", "referral", "campaign", "manual", "social", "google", "organic"]).optional(),
  collegeInterest: z.array(z.string()).optional(),
  collegeName: z.string().optional(),
  courseInterest: z.string().optional(),
  status: z.enum(["new", "contacted", "interested", "converted", "rejected"]).default("new")
});

const LeadFormModal = ({ isOpen, onClose, initialData = null }) => {
  const createMutation = useCreateLead();
  const updateMutation = useUpdateLead();
  const isEdit = !!initialData;

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      status: "new",
      source: "website"
    }
  });

  useEffect(() => {
    if (initialData) {
      setValue("name", initialData.name);
      setValue("email", initialData.email || "");
      setValue("phone", initialData.phone);
      setValue("collegeName", initialData.collegeName || "");
      setValue("courseInterest", initialData.courseInterest || initialData.courseName || initialData.course || "");
      setValue("status", initialData.status);
    } else {
      reset({
        status: "new",
        source: "website",
        name: "",
        email: "",
        phone: "",
        collegeName: "",
        courseInterest: ""
      });
    }
  }, [initialData, setValue, reset]);

  if (!isOpen) return null;

  const onSubmit = (data) => {
    if (isEdit) {
      updateMutation.mutate({ id: initialData._id, data }, {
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
            <h2 className="text-xl font-black text-gray-900 tracking-tight">{isEdit ? "Edit Lead" : "Add New Lead"}</h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              {isEdit ? `Updating details for ${initialData.name}` : "Create a new lead entry"}
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 bg-gray-50/30 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Full Name" 
              placeholder="John Doe" 
              icon={RiUserLine}
              error={errors.name?.message}
              {...register("name")}
            />
            <Input 
              label="Phone Number" 
              placeholder="+919876543210" 
              icon={RiPhoneLine}
              error={errors.phone?.message}
              {...register("phone")}
            />
          </div>

          <Input 
            label="Email Address" 
            placeholder="john@example.com" 
            icon={RiMailLine}
            error={errors.email?.message}
            {...register("email")}
          />

          <Input 
            label="College Interest" 
            placeholder="Indian Institute of Technology" 
            icon={RiBuildingLine}
            error={errors.collegeName?.message}
            {...register("collegeName")}
          />

          <Input 
            label="Course Interest" 
            placeholder="B.Tech Computer Science" 
            icon={RiBookLine}
            error={errors.courseInterest?.message}
            {...register("courseInterest")}
          />

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 block">Status</label>
            <select 
              {...register("status")}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm h-[42px]"
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="interested">Interested</option>
              <option value="converted">Converted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" loading={isEdit ? updateMutation.isPending : createMutation.isPending} className="flex-1 shadow-lg shadow-blue-100">
              {isEdit ? "Save Changes" : "Create Lead"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default LeadFormModal;