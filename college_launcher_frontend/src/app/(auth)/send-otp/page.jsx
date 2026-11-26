"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { phoneSchema } from "@/feature/auth/schema/auth.schema";
import { useAuth } from "@/feature/auth/hooks/useAuth";
import { useRouter } from "next/navigation";
import { RiPhoneLine } from "react-icons/ri";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";

export default function SendOTPPage() {
  const { sendOTPMutation } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(phoneSchema),
  });

  const onSubmit = (data) => {
    sendOTPMutation.mutate(data.phone, {
      onSuccess: () => {
        localStorage.setItem("pending_phone_verification", data.phone);
        router.push("/verify-otp");
      }
    });
  };

  const serverError = sendOTPMutation.error?.response?.data?.message;

  return (
    <Card className="max-w-md mx-auto w-full">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          Phone Verification
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Enter your phone number to receive a secure code
        </p>
      </div>

      {serverError && (
        <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-xl text-sm text-center">
          {serverError}
        </div>
      )}

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Mobile Number"
          type="tel"
          placeholder="+919876543210"
          icon={RiPhoneLine}
          error={errors.phone?.message}
          {...register("phone")}
        />

        <Button
          type="submit"
          loading={sendOTPMutation.isPending}
        >
          Request Secure Code
        </Button>
      </form>
    </Card>
  );
}
