"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import apiClient from "@/services/apiClient";
import { Loader2, Mail } from "lucide-react";

const otpSchema = z.object({
  otp: z
    .string()
    .min(6, "Please enter the 6-digit OTP")
    .max(6, "Please enter the 6-digit OTP"),
});

type OTPFormData = z.infer<typeof otpSchema>;

interface OTPVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  onSuccess: () => void;
}

export function OTPVerificationModal({
  isOpen,
  onClose,
  email,
  onSuccess,
}: OTPVerificationModalProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<OTPFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const onSubmit = async (data: OTPFormData) => {
    setLoading(true);
    try {
      await apiClient.post("/auth/verify-email", {
        email: email.toLowerCase().trim(),
        otp: data.otp,
      });
      showToast("Email verified successfully!", "success");
      reset();
      onSuccess();
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Invalid OTP. Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Verify Your Email" size="md">
      <div className="space-y-6 py-2">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary">
            <Mail className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">
            Enter Verification Code
          </h3>
          <p className="text-sm text-muted-foreground">
            We've sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Controller
              control={control}
              name="otp"
              render={({ field }) => (
                <input
                  {...field}
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  className="w-full h-12 rounded-xl border border-border bg-background text-center text-xl font-bold tracking-widest text-foreground placeholder:text-muted-foreground placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-transparent transition-all"
                  disabled={loading}
                  onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              )}
            />
            {errors.otp && (
              <p className="text-xs text-red-500 mt-1.5 text-center">
                {errors.otp.message}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full rounded-xl h-12 mt-2" disabled={loading}>
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin mx-auto" />
            ) : (
              "Verify & Proceed"
            )}
          </Button>
        </form>

        <div className="text-center text-xs text-muted-foreground mt-4">
          Did not receive the code? Please check your spam folder.
          {process.env.NODE_ENV === "development" && (
            <div className="mt-2 text-[10px] text-orange-500 font-semibold bg-orange-50/50 p-2 rounded-lg border border-orange-100">
              Dev Mode Tip: Check terminal logs for backend generated OTP (or try "123456" in dev mode).
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
