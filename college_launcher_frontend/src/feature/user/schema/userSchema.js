import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  phone: z
    .string()
    .min(10, "Phone must be at least 10 digits")
    .regex(/^[0-9+\-\s()]+$/, "Enter a valid phone number"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters"),
  role: z.enum(
    ["student", "college", "agent", "counselor", "finance", "admin", "super_admin"],
    { required_error: "Please select a role" }
  ),
  isActive: z.boolean().default(true),
  isVerified: z.boolean().default(false),
});

export const editUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  phone: z
    .string()
    .min(10, "Phone must be at least 10 digits")
    .regex(/^[0-9+\-\s()]+$/, "Enter a valid phone number"),
  role: z.enum(
    ["student", "college", "agent", "counselor", "finance", "admin", "super_admin"],
    { required_error: "Please select a role" }
  ),
  isActive: z.boolean().default(true),
  isVerified: z.boolean().default(false),
});
