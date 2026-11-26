"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema } from "@/feature/auth/schema/auth.schema";
import { useAuth } from "@/feature/auth/hooks/useAuth";
import { useRouter } from "next/navigation";
import { RiLockPasswordLine, RiKeyLine } from "react-icons/ri";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";

export default function ResetPasswordPage() {
  const { resetPasswordMutation } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: ""
    }
  });

  useEffect(() => {
    const storedEmail = typeof window !== 'undefined' ? localStorage.getItem("reset_password_email") : "";
    if (storedEmail) {
      setValue("email", storedEmail);
    }
  }, [setValue]);

  const onSubmit = (data) => {
    const email = data.email || (typeof window !== 'undefined' ? localStorage.getItem("reset_password_email") : "");
    resetPasswordMutation.mutate({
      email: email || undefined,
      otp: data.otp,
      newPassword: data.newPassword,
    }, {
      onSuccess: () => {
        localStorage.removeItem("reset_password_email");
        router.push("/login");
      }
    });
  };

  const serverError = resetPasswordMutation.error?.response?.data?.message;

  return (
    <Card className="max-w-md mx-auto w-full">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          New Password
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Enter your recovery code and new password
        </p>
      </div>

      {serverError && (
        <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-xl text-sm text-center">
          {serverError}
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Recovery OTP"
          placeholder="123456"
          icon={RiKeyLine}
          maxLength={6}
          error={errors.otp?.message}
          className="font-mono "
          {...register("otp")}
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
          label="Confirm Password"
          type="password"
          placeholder="••••••••"
          icon={RiLockPasswordLine}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button
          type="submit"
          loading={resetPasswordMutation.isPending}
          className="mt-4"
        >
          Reset My Password
        </Button>
      </form>
    </Card>
  );
}
