"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useAgentProfile, useUpdateAgentProfile } from "../hooks/useAgent";
import Card from "@/shared/components/ui/Card";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import { RiUserLine, RiLoader4Line } from "react-icons/ri";

export default function AgentProfilePage() {
  const { data, isLoading } = useAgentProfile();
  const updateProfile = useUpdateAgentProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (data?.profile) {
      reset({
        bio: data.profile.bio || "",
        region: data.profile.region || "",
        specialization: data.profile.specialization || "",
        experience: data.profile.experience || "",
        phone: data.profile.phone || "",
      });
    }
  }, [data, reset]);

  const onSubmit = (values) => {
    updateProfile.mutate(values);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  const { profile, stats, wallet } = data || {};

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your profile information</p>
      </div>

      {/* Profile Header */}
      <Card className="flex items-center gap-5">
        <div className="h-16 w-16 rounded-2xl bg-primary-50 flex items-center justify-center shrink-0">
          <RiUserLine className="text-3xl text-primary-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-lg font-semibold text-gray-900">{profile?.name}</h2>
            <StatusBadge status={stats?.kycStatus} size="sm" />
          </div>
          <p className="text-sm text-gray-500">{profile?.email}</p>
          <div className="flex gap-4 mt-2 flex-wrap">
            <span className="text-xs text-gray-400">
              <span className="font-medium text-gray-700">{stats?.totalReferred ?? 0}</span> Students
            </span>
            <span className="text-xs text-gray-400">
              <span className="font-medium text-gray-700">{stats?.totalCommissions ?? 0}</span> Commissions
            </span>
            <span className="text-xs text-gray-400">
              Wallet: <span className="font-medium text-gray-700">₹{(wallet?.balance ?? 0).toLocaleString()}</span>
            </span>
          </div>
        </div>
      </Card>

      {/* Edit Form */}
      <Card>
        <h3 className="font-semibold text-gray-900 mb-6">Edit Profile</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input
              label="Phone"
              placeholder="Enter phone number"
              error={errors.phone?.message}
              {...register("phone")}
            />
            <Input
              label="Region"
              placeholder="e.g. North India"
              error={errors.region?.message}
              {...register("region")}
            />
            <Input
              label="Specialization"
              placeholder="e.g. Engineering, Medical"
              error={errors.specialization?.message}
              {...register("specialization")}
            />
            <Input
              label="Experience"
              placeholder="e.g. 5 years"
              error={errors.experience?.message}
              {...register("experience")}
            />
          </div>

          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Bio</label>
            <textarea
              rows={4}
              placeholder="Write a short bio..."
              className="w-full rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-all duration-200 hover:border-gray-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 resize-none"
              {...register("bio")}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={updateProfile.isPending}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
