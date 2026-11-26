"use client";

import React, { useEffect, Suspense } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@/feature/auth/schema/auth.schema";
import { useAuth } from "@/feature/auth/hooks/useAuth";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { RiUserLine, RiMailLine, RiPhoneLine, RiLockPasswordLine } from "react-icons/ri";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import Select from "@/shared/components/ui/Select";

function RegisterPageContent() {
  const { registerMutation } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const ref = searchParams.get("ref");
      if (ref) {
        window.sessionStorage.setItem("referral_code", ref);
      }
    }
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "student",
    },
  });

  const onSubmit = (data) => {
    const { confirmPassword, ...registerData } = data;
    const referralCode = typeof window !== "undefined" ? window.sessionStorage.getItem("referral_code") : null;
    
    registerMutation.mutate({
      ...registerData,
      ref: referralCode || undefined
    }, {
      onSuccess: () => {
        localStorage.setItem("pending_verification_email", data.email);
        router.push("/verify-email");
      }
    });
  };

  const serverError = registerMutation.error?.response?.data?.message;

  return (
    <Card className="max-w-md mx-auto w-full">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Create Account
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Join us today and start your journey
        </p>
      </div>

      {serverError && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-600 p-3 rounded text-sm text-center">
          {serverError}
        </div>
      )}

      <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Full Name"
          placeholder="Name"
          icon={RiUserLine}
          error={errors.name?.message}
          {...register("name")}
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="email@example.com"
          icon={RiMailLine}
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Phone Number"
          type="tel"
          placeholder="+1234567890"
          icon={RiPhoneLine}
          error={errors.phone?.message}
          {...register("phone")}
        />

        <Controller
          name="role"
          control={control}
          render={({ field: { value, onChange } }) => (
            <Select
              label="Register As"
              value={value}
              onValueChange={onChange}
              error={errors.role?.message}
              options={[
                { value: "student", label: "Student" },
                { value: "college", label: "College Representative" },
                { value: "agent", label: "Agent / Counselor" }
              ]}
            />
          )}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            icon={RiLockPasswordLine}
            error={errors.password?.message}
            {...register("password")}
          />
          <Input
            label="Confirm"
            type="password"
            placeholder="••••••••"
            icon={RiLockPasswordLine}
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
        </div>

        <Button
          type="submit"
          loading={registerMutation.isPending}
          className="mt-4"
        >
          Sign Up
        </Button>

        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-blue-600 font-semibold hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="text-center py-6 text-gray-500 font-medium">Loading...</div>}>
      <RegisterPageContent />
    </Suspense>
  );
}
