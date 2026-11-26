"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/feature/auth/schema/auth.schema";
import { useAuth } from "@/feature/auth/hooks/useAuth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RiMailLine, RiLockPasswordLine } from "react-icons/ri";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";

const roleDashboardMap = {
  student: "/dashboard/student",
  counselor: "/dashboard/counselor",
  agent: "/dashboard/agent",
  college: "/dashboard/college",
  college_admin: "/dashboard/college",
  super_admin: "/dashboard",
  admin: "/dashboard",
  finance: "/dashboard/finance/dashboard",
};

const getRoleValue = (user) => {
  if (typeof user?.role === 'string') return user.role;
  return user?.role?.value || "super_admin";
};

export default function LoginPage() {
  const { loginMutation } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data) => {
    loginMutation.mutate(data, {
      onSuccess: (response) => {
        const { user } = response.data.data;
        const role = getRoleValue(user);
        const redirectPath = roleDashboardMap[role] || "/dashboard";
        router.push(redirectPath);
      },
    });
  };

  const serverError = loginMutation.error?.response?.data?.message;

  return (
    <Card className="max-w-md mx-auto w-full">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Sign In
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Enter your credentials to access your account
        </p>
      </div>

      {serverError && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-600 p-3 rounded text-sm text-center">
          {serverError}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Email Address"
          type="email"
          placeholder="email@example.com"
          icon={RiMailLine}
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">Password</label>
            <Link href="/forgot-password" size="sm" className="text-xs text-blue-600 hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input
            type="password"
            placeholder="••••••••"
            icon={RiLockPasswordLine}
            error={errors.password?.message}
            {...register("password")}
          />
        </div>

        <Button
          type="submit"
          loading={loginMutation.isPending}
          className="mt-2"
        >
          Login
        </Button>

        <p className="text-center text-sm text-gray-500 mt-4">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="text-blue-600 font-semibold hover:underline"
          >
            Sign up
          </Link>
        </p>
      </form>
    </Card>
  );
}
