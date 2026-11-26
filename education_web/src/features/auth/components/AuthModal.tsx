"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Phone, Mail, User, CheckCircle } from "lucide-react";
import { phoneSchema, otpSchema } from "@/lib/schemas";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { showToast } = useToast();
  const { login, verifyOTP, completeProfile, loginWithGoogle, loginWithGithub } = useAuth();
  const [step, setStep] = useState<"login" | "otp" | "details">("login");
  const [loading, setLoading] = useState(false);

  const phoneForm = useForm({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });

  const otpForm = useForm({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const detailsForm = useForm({
    defaultValues: { name: "", email: "" },
  });

  const handleSendOTP = async (data: { phone: string }) => {
    setLoading(true);
    await login(data.phone);
    setLoading(false);
    setStep("otp");
    showToast(`OTP sent to ${data.phone} `, "info");
  };

  const handleVerifyOTP = async (data: { otp: string }) => {
    setLoading(true);
    const isValid = await verifyOTP(data.otp);
    setLoading(false);
    if (isValid) {
      setStep("details");
    } else {
      showToast("Invalid OTP. Please try again.", "error");
    }
  };

  const handleComplete = async (data: { name: string; email: string }) => {
    setLoading(true);
    await completeProfile({ name: data.name, email: data.email });
    setLoading(false);
    showToast("Logged in successfully!", "success");
    onClose();
    phoneForm.reset();
    otpForm.reset();
    detailsForm.reset();
    setStep("login");
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    await loginWithGoogle();
    setLoading(false);
    showToast("Logged in with Google!", "success");
    onClose();
  };

  const handleGithubLogin = async () => {
    setLoading(true);
    await loginWithGithub();
    setLoading(false);
    showToast("Logged in with GitHub!", "success");
    onClose();
  };

  const handleClose = () => {
    onClose();
    setStep("login");
    phoneForm.reset();
    otpForm.reset();
    detailsForm.reset();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={step === "details" ? "Complete Profile" : "Welcome Back"} size="md">
      {step === "login" && (
        <div className="space-y-4">
          <div className="mb-6 text-center">
            <p className="text-sm text-muted-foreground">Choose login method to continue</p>
          </div>
          <div className="grid gap-3">
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-background px-4 py-3 font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>
            <button
              onClick={handleGithubLogin}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-background px-4 py-3 font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              Continue with GitHub
            </button>
          </div>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with phone</span>
            </div>
          </div>
          <form onSubmit={phoneForm.handleSubmit(handleSendOTP)} className="space-y-4">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary-100">
                <Phone className="h-6 w-6 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">Enter your mobile number to continue</p>
            </div>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Controller
                control={phoneForm.control}
                name="phone"
                render={({ field }) => (
                  <input
                    {...field}
                    type="tel"
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="Enter mobile number"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 pl-12 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    maxLength={10}
                  />
                )}
              />
            </div>
            {phoneForm.formState.errors.phone && (
              <p className="text-sm text-red-500">{phoneForm.formState.errors.phone.message}</p>
            )}
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Send OTP"}
            </Button>
          </form>
        </div>
      )}

      {step === "otp" && (
        <form onSubmit={otpForm.handleSubmit(handleVerifyOTP)} className="space-y-4">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle className="h-6 w-6 text-emerald-600" />
            </div>
            <p className="text-sm text-muted-foreground">OTP sent to {phoneForm.getValues("phone")}</p>
            <button type="button" onClick={() => setStep("login")} className="text-sm text-primary hover:underline">Change number</button>
          </div>
          <div className="relative">
            <Controller
              control={otpForm.control}
              name="otp"
              render={({ field }) => (
                <input
                  {...field}
                  type="text"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value.slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-center text-lg tracking-widest text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  maxLength={6}
                />
              )}
            />
          </div>
          {otpForm.formState.errors.otp && (
            <p className="text-sm text-red-500">{otpForm.formState.errors.otp.message}</p>
          )}
          <p className="text-xs text-center text-muted-foreground">Demo OTP: 123456</p>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify OTP"}
          </Button>
        </form>
      )}

      {step === "details" && (
        <form onSubmit={detailsForm.handleSubmit(handleComplete)} className="space-y-4">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-purple-100">
              <User className="h-6 w-6 text-purple-600" />
            </div>
            <p className="text-sm text-muted-foreground">Almost done! Complete your profile</p>
          </div>
          <div className="relative">
            <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Controller
              control={detailsForm.control}
              name="name"
              rules={{ required: "Name is required" }}
              render={({ field }) => (
                <input
                  {...field}
                  type="text"
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-border bg-background px-4 pl-12 py-3 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              )}
            />
          </div>
          {detailsForm.formState.errors.name && (
            <p className="text-sm text-red-500">{detailsForm.formState.errors.name.message}</p>
          )}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Controller
              control={detailsForm.control}
              name="email"
              rules={{ required: "Email is required" }}
              render={({ field }) => (
                <input
                  {...field}
                  type="email"
                  placeholder="Email Address"
                  className="w-full rounded-xl border border-border bg-background px-4 pl-12 py-3 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              )}
            />
          </div>
          {detailsForm.formState.errors.email && (
            <p className="text-sm text-red-500">{detailsForm.formState.errors.email.message}</p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Complete Profile"}
          </Button>
        </form>
      )}
    </Modal>
  );
}
