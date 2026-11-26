"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema } from "@/feature/auth/schema/auth.schema";
import { useAuth } from "@/feature/auth/hooks/useAuth";
import ProtectedRoute from "@/feature/auth/component/ProtectedRoute";
import { RiLockPasswordLine } from "react-icons/ri";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";

export default function ChangePasswordPage() {
  const { changePasswordMutation } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = (data) => {
    changePasswordMutation.mutate({
      oldPassword: data.oldPassword,
      newPassword: data.newPassword,
    });
  };

  const serverError = changePasswordMutation.error?.response?.data?.message;
  const isSuccess = changePasswordMutation.isSuccess;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-950 p-8 flex items-center justify-center">
        <Card className="max-w-md mx-auto w-full">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Security Update
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Change your password to keep your account safe
            </p>
          </div>

          {(serverError || isSuccess) && (
            <div className={`mb-6 p-3 rounded-xl text-sm text-center ${serverError ? 'bg-red-500/10 border border-red-500/50 text-red-500' : 'bg-green-500/10 border border-green-500/50 text-green-500'}`}>
              {serverError || "Password changed successfully! Logging out..."}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <Input
              label="Current Password"
              type="password"
              placeholder="••••••••"
              icon={RiLockPasswordLine}
              error={errors.oldPassword?.message}
              {...register("oldPassword")}
            />

            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              icon={RiLockPasswordLine}
              error={errors.newPassword?.message}
              {...register("newPassword")}
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              icon={RiLockPasswordLine}
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />

            <Button
              type="submit"
              loading={changePasswordMutation.isPending}
              className="mt-6"
            >
              Update My Password
            </Button>
          </form>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
