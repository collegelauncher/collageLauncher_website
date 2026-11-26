"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useAuth } from "@/feature/auth/hooks/useAuth";
import { useRouter } from "next/navigation";
import { RiShieldKeyholeLine } from "react-icons/ri";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import OtpInput from "@/shared/components/ui/OtpInput";

export default function VerifyEmailPage() {
  const { verifyEmailMutation } = useAuth();
  const router = useRouter();

  const { control, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      otp: "",
      email: ""
    }
  });

  const email = watch("email");

  useEffect(() => {
    const storedEmail = typeof window !== 'undefined' ? localStorage.getItem("pending_verification_email") : "";
    if (storedEmail) {
      setValue("email", storedEmail);
    }
  }, [setValue]);

  const onSubmit = (data) => {
    if (data.otp.length !== 6) return;

    verifyEmailMutation.mutate({ email: data.email, otp: data.otp }, {
      onSuccess: () => {
        localStorage.removeItem("pending_verification_email");
        router.push("/login");
      }
    });
  };

  const serverError = verifyEmailMutation.error?.response?.data?.message;
  const isSuccess = verifyEmailMutation.isSuccess;

  return (
    <Card className="max-w-md mx-auto w-full">
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-2xl bg-blue-500/10 border border-blue-500/20 mb-6 shadow-inner">
          <RiShieldKeyholeLine className="h-10 w-10 text-blue-500" />
        </div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          Verify Email
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          We&apos;ve sent a 6-digit code to <br />
          <span className="text-slate-200 font-bold underline decoration-blue-500/50 underline-offset-4">{email || "your email"}</span>
        </p>
      </div>

      {(serverError || isSuccess) && (
        <div className={`mt-6 p-3 rounded-xl text-sm text-center ${serverError ? 'bg-red-500/10 border border-red-500/50 text-red-500' : 'bg-green-500/10 border border-green-500/50 text-green-500'}`}>
          {serverError || "Email verified successfully! Redirecting..."}
        </div>
      )}

      <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name="otp"
          control={control}
          rules={{ required: true, minLength: 6 }}
          render={({ field }) => (
            <OtpInput value={field.value} onChange={field.onChange} length={6} />
          )}
        />

        <Button
          type="submit"
          loading={verifyEmailMutation.isPending}
          className="mt-6"
        >
          Verify My Account
        </Button>

        <p className="text-center text-sm text-slate-400">
          Didn&apos;t receive the code?{" "}
          <button
            type="button"
            className="font-bold text-blue-500 hover:text-blue-400 transition-colors"
          >
            Resend Code
          </button>
        </p>
      </form>
    </Card>
  );
}
