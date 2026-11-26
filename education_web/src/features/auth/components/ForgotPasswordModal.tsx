"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import apiClient from "@/services/apiClient";
import { Loader2, Mail, Lock, Eye, EyeOff, KeyRound, CheckCircle } from "lucide-react";

const emailSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

const resetPasswordSchema = z.object({
  otp: z.string().min(6, "OTP must be 6 digits").max(6, "OTP must be 6 digits"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

type EmailFormData = z.infer<typeof emailSchema>;
type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const { showToast } = useToast();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const resetForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { otp: "", newPassword: "" },
  });

  const handleSendOTP = async (data: EmailFormData) => {
    setLoading(true);
    try {
      const formattedEmail = data.email.toLowerCase().trim();
      await apiClient.post("/auth/forgot-password", { email: formattedEmail });
      setEmail(formattedEmail);
      setStep("reset");
      showToast("If the email exists, a reset OTP has been sent.", "info");
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to send reset code. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (data: ResetPasswordFormData) => {
    setLoading(true);
    try {
      await apiClient.post("/auth/reset-password", {
        email,
        otp: data.otp,
        newPassword: data.newPassword,
      });
      showToast("Password reset successfully! Please sign in with your new password.", "success");
      handleClose();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to reset password. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
    setStep("email");
    setEmail("");
    emailForm.reset();
    resetForm.reset();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={step === "email" ? "Forgot Password" : "Reset Password"}
      size="md"
    >
      {step === "email" && (
        <div className="space-y-5 py-2">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
              <KeyRound className="h-7 w-7" />
            </div>
            <p className="text-sm text-muted-foreground">
              Enter the email address associated with your account, and we will send you an OTP to reset your password.
            </p>
          </div>

          <form onSubmit={emailForm.handleSubmit(handleSendOTP)} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Controller
                  control={emailForm.control}
                  name="email"
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="email"
                      placeholder="you@example.com"
                      className="h-12 pl-12"
                      error={emailForm.formState.errors.email?.message}
                      disabled={loading}
                    />
                  )}
                />
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full rounded-xl h-12 mt-2" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : "Send Reset Code"}
            </Button>
          </form>
        </div>
      )}

      {step === "reset" && (
        <div className="space-y-5 py-2">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle className="h-7 w-7" />
            </div>
            <p className="text-sm text-muted-foreground">
              We've sent a 6-digit OTP to <span className="font-semibold text-foreground">{email}</span>. Enter it below along with your new password.
            </p>
          </div>

          <form onSubmit={resetForm.handleSubmit(handleResetPassword)} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                Verification OTP
              </label>
              <Controller
                control={resetForm.control}
                name="otp"
                render={({ field }) => (
                  <input
                    {...field}
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    className="w-full h-12 rounded-xl border border-border bg-background text-center text-lg font-bold tracking-widest text-foreground placeholder:text-muted-foreground placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-transparent transition-all"
                    disabled={loading}
                    onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  />
                )}
              />
              {resetForm.formState.errors.otp && (
                <p className="text-xs text-red-500 mt-1">{resetForm.formState.errors.otp.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Controller
                  control={resetForm.control}
                  name="newPassword"
                  render={({ field }) => (
                    <input
                      {...field}
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="w-full h-12 pl-12 pr-12 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-transparent transition-all"
                      disabled={loading}
                    />
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {resetForm.formState.errors.newPassword && (
                <p className="text-xs text-red-500 mt-1">{resetForm.formState.errors.newPassword.message}</p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full rounded-xl h-12 mt-4" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : "Reset Password"}
            </Button>

            <button
              type="button"
              onClick={() => setStep("email")}
              className="w-full text-center text-sm text-primary hover:underline mt-2 block"
              disabled={loading}
            >
              Back to Email Input
            </button>
          </form>
        </div>
      )}
    </Modal>
  );
}
