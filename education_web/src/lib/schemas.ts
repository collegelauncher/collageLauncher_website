import { z } from "zod";

export const loginWithPhoneSchema = z.object({
  phone: z
    .string()
    .min(10, "Please enter a valid 10-digit mobile number")
    .max(10, "Please enter a valid 10-digit mobile number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address").optional().or(z.literal("")),
  phone: z
    .string()
    .length(10, "Please enter a valid 10-digit mobile number")
    .optional()
    .or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

export const signupSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(10, "Please enter a valid 10-digit mobile number")
    .max(10, "Please enter a valid 10-digit mobile number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  termsAccepted: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms and conditions",
  }),
});

export const otpSchema = z.object({
  otp: z
    .string()
    .min(6, "Please enter the 6-digit OTP")
    .max(6, "Please enter the 6-digit OTP"),
});

export const phoneSchema = z.object({
  phone: z
    .string()
    .min(10, "Please enter a valid 10-digit mobile number")
    .max(10, "Please enter a valid 10-digit mobile number"),
});

export const profileCompletionSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  dateOfBirth: z.string().optional(),
  fatherName: z.string().min(2, "Father's name is required"),
  motherName: z.string().min(2, "Mother's name is required"),
  address: z.string().optional(),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  district: z.string().min(1, "District is required"),
  city: z.string().min(1, "City is required"),
  guardianPhone: z
    .string()
    .min(10, "Please enter a valid 10-digit mobile number")
    .max(10, "Please enter a valid 10-digit mobile number"),
  aadharNumber: z
    .string()
    .max(12, "Aadhar number must be 12 digits")
    .optional()
    .or(z.literal("")),
});

export const applyFormSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(10, "Please enter a valid 10-digit mobile number")
    .max(10, "Please enter a valid 10-digit mobile number"),
  course: z.string().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  location: z.string().optional(),
  marks: z.string().optional(),
  message: z.string().optional(),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(10, "Please enter a valid 10-digit mobile number")
    .max(10, "Please enter a valid 10-digit mobile number"),
  course: z.string().optional(),
  message: z.string().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type LoginWithPhoneFormData = z.infer<typeof loginWithPhoneSchema>;
export type SignupFormData = z.infer<typeof signupSchema>;
export type OTPFormData = z.infer<typeof otpSchema>;
export type PhoneFormData = z.infer<typeof phoneSchema>;
export type ProfileCompletionFormData = z.infer<typeof profileCompletionSchema>;
export type ApplyFormData = z.infer<typeof applyFormSchema>;
export type ContactFormData = z.infer<typeof contactSchema>;