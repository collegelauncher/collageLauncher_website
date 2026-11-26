"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema } from "@/feature/auth/schema/auth.schema";
import { useAuth } from "@/feature/auth/hooks/useAuth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RiMailLine, RiArrowLeftSLine } from "react-icons/ri";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";

export default function ForgotPasswordPage() {
  const { forgotPasswordMutation } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (data) => {
    forgotPasswordMutation.mutate(data.email, {
      onSettled: () => {
        localStorage.setItem("reset_password_email", data.email);
        router.push("/reset-password");
      }
    });
  };

  return (
    <Card className="max-w-md mx-auto w-full">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          Forgot Password?
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          No worries, we&apos;ll send you reset instructions.
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Email Address"
          type="email"
          placeholder="john@example.com"
          icon={RiMailLine}
          error={errors.email?.message}
          {...register("email")}
        />

        <Button
          type="submit"
          loading={forgotPasswordMutation.isPending}
        >
          Send Reset Instructions
        </Button>

        <Link
          href="/login"
          className="flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-white transition-colors font-medium mt-6"
        >
          <RiArrowLeftSLine className="text-xl" /> Back to login
        </Link>
      </form>
    </Card>
  );
}
