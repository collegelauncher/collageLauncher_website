"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { phoneSchema, otpSchema, profileCompletionSchema } from "@/lib/schemas";
import type { PhoneFormData, OTPFormData, ProfileCompletionFormData } from "@/lib/schemas";

export type AuthStep = "login" | "otp" | "details";

export function useAuthModal(onClose: () => void) {
  const { login, verifyOTP, completeProfile, loginWithGoogle, loginWithGithub, user } = useAuth();
  const { showToast } = useToast();
  
  const [step, setStep] = useState<AuthStep>("login");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const phoneForm = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });

  const otpForm = useForm<OTPFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const profileForm = useForm<ProfileCompletionFormData>({
    resolver: zodResolver(profileCompletionSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      dateOfBirth: "",
      fatherName: "",
      motherName: "",
      address: "",
      guardianPhone: "",
      aadharNumber: "",
    },
  });

  const handleSendOTP = async (data: PhoneFormData) => {
    setLoading(true);
    await login(data.phone);
    setLoading(false);
    setPhone(data.phone);
    setStep("otp");
    showToast(`OTP sent to ${data.phone}`, "info");
  };

  const handleVerifyOTP = async (data: OTPFormData) => {
    setLoading(true);
    const isValid = await verifyOTP(data.otp);
    setLoading(false);
    if (isValid) {
      setStep("details");
    } else {
      showToast("Invalid OTP. Please try again.", "error");
    }
  };

  const handleComplete = async (data: ProfileCompletionFormData) => {
    setLoading(true);
    await completeProfile({ name: data.name, email: data.email });
    setLoading(false);
    showToast("Logged in successfully!", "success");
    onClose();
    reset();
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

  const reset = () => {
    setStep("login");
    setPhone("");
    phoneForm.reset();
    otpForm.reset();
    profileForm.reset();
  };

  const handleClose = () => {
    onClose();
    reset();
  };

  return {
    step,
    phone,
    loading,
    setLoading,
    phoneForm,
    otpForm,
    profileForm,
    handleSendOTP,
    handleVerifyOTP,
    handleComplete,
    handleGoogleLogin,
    handleGithubLogin,
    handleClose,
    reset,
  };
}