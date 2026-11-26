"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/shared/Card";
import { PageHeader } from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import apiClient from "@/services/apiClient";
import { OTPVerificationModal } from "@/features/auth/components";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Phone,
  User,
  Sparkles,
  GraduationCap,
  Users,
  Building2,
  UserCheck,
  Loader2,
} from "lucide-react";

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(10, "Please enter a valid 10-digit mobile number")
    .max(10, "Please enter a valid 10-digit mobile number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type SignupFormData = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState("Student");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOtpOpen, setIsOtpOpen] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const handleOtpSuccess = () => {
    setIsOtpOpen(false);
    router.push("/login");
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const ref = searchParams.get("ref");
      if (ref) {
        window.sessionStorage.setItem("referral_code", ref);
      }
    }
  }, [searchParams]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
    },
  });

  const roles = [
    {
      name: "Student",
      icon: GraduationCap,
      color: "bg-primary-100 text-primary",
      desc: "Access your profile",
    },
    {
      name: "Counseller",
      icon: UserCheck,
      color: "bg-emerald-100 text-emerald-600",
      desc: "Manage students",
    },
    {
      name: "College",
      icon: Building2,
      color: "bg-purple-100 text-purple-600",
      desc: "College dashboard",
    },
    {
      name: "Affiliate",
      icon: Users,
      color: "bg-accent-light text-accent-hover",
      desc: "Partner portal",
    },
  ];

  const onSubmit = async (data: SignupFormData) => {
    setLoading(true);
    // Map selectedRole to backend roles
    let roleStr = "student";
    if (selectedRole === "Counseller") roleStr = "counselor";
    if (selectedRole === "College") roleStr = "college";
    if (selectedRole === "Affiliate") roleStr = "agent";

    const referralCode = typeof window !== "undefined" ? window.sessionStorage.getItem("referral_code") : null;

    try {
      await apiClient.post("/auth/register", {
        ...data,
        role: roleStr,
        ref: referralCode || undefined,
      });
      showToast("Registration successful! Please check your email for verification OTP.", "success");
      setRegisteredEmail(data.email);
      setIsOtpOpen(true);
    } catch (err: any) {
      showToast(err.response?.data?.message || "Registration failed. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Join Us"
        subtitle="Create your account"
        breadcrumbs={[{ label: "Sign Up" }]}
      />

      <main className="min-h-screen bg-secondary py-12">
        <Container>
          <div className="max-w-5xl mx-auto">
            {/* ROLE SELECTION */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {roles.map((role, index) => {
                const Icon = role.icon;

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedRole(role.name)}
                    className="group transition-all duration-300"
                  >
                    <Card
                      className={`p-6 text-center border-2 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer ${selectedRole === role.name
                          ? "border-primary-500 shadow-lg bg-primary-50/50"
                          : "border-transparent"
                        }`}
                    >
                      <div
                        className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${role.color} mb-4 group-hover:scale-110 transition-transform`}
                      >
                        <Icon className="h-7 w-7" />
                      </div>

                      <h3 className="font-bold text-foreground mb-1">
                        {role.name}
                      </h3>

                      <p className="text-sm text-muted-foreground">{role.desc}</p>
                    </Card>
                  </button>
                );
              })}
            </div>

            {/* SIGNUP CARD */}
            <div className="max-w-md mx-auto">
              <Card className="p-8">
                <div className="text-center mb-8">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-light text-white mb-4">
                    <Sparkles className="h-8 w-8" />
                  </div>

                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 text-primary text-sm font-semibold mb-4">
                    Sign up as {selectedRole}
                  </div>

                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    Create Account
                  </h2>

                  <p className="text-muted-foreground">
                    Join us as a {selectedRole} and get started today.
                  </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Controller
                        control={control}
                        name="name"
                        render={({ field }) => (
                          <Input
                            {...field}
                            type="text"
                            placeholder="Enter your full name"
                            className="h-12 pl-12"
                            error={errors.name?.message}
                            disabled={loading}
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Controller
                        control={control}
                        name="email"
                        render={({ field }) => (
                          <Input
                            {...field}
                            type="email"
                            placeholder="you@example.com"
                            className="h-12 pl-12"
                            error={errors.email?.message}
                            disabled={loading}
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Controller
                        control={control}
                        name="phone"
                        render={({ field }) => (
                          <Input
                            {...field}
                            type="tel"
                            placeholder="9690011122"
                            maxLength={10}
                            className="h-12 pl-12"
                            error={errors.phone?.message}
                            disabled={loading}
                            onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Controller
                        control={control}
                        name="password"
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
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="rounded border-border text-primary focus:ring-accent/20"
                      required
                    />
                    <span className="text-muted-foreground">
                      I agree to the{" "}
                      <Link
                        href="/terms"
                        className="text-primary hover:underline font-medium"
                      >
                        Terms & Conditions
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/privacy"
                        className="text-primary hover:underline font-medium"
                      >
                        Privacy Policy
                      </Link>
                    </span>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full rounded-full h-12"
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        Create Account as {selectedRole}
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>
                </form>
              </Card>

              <p className="mt-8 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-primary hover:underline font-semibold"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </Container>
      </main>

      <OTPVerificationModal
        isOpen={isOtpOpen}
        onClose={() => setIsOtpOpen(false)}
        email={registeredEmail}
        onSuccess={handleOtpSuccess}
      />
    </>
  );
}
