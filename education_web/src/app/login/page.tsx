"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/shared/Card";
import { PageHeader } from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { ForgotPasswordModal } from "@/features/auth/components";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  GraduationCap,
  Users,
  Building2,
  UserCheck,
  ArrowRight,
  Loader2,
} from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState("Student");
  const [loading, setLoading] = useState(false);
  const { loginWithEmail } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [isForgotOpen, setIsForgotOpen] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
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
      name: "Counselor",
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

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    // Map selectedRole to backend roles
    let roleStr = "student";
    if (selectedRole === "Counselor") roleStr = "counselor";
    if (selectedRole === "College") roleStr = "college";
    if (selectedRole === "Affiliate") roleStr = "agent";

    try {
      await loginWithEmail(data.email, data.password, roleStr);
      showToast("Logged in successfully!", "success");
      
      const searchParams = new URLSearchParams(window.location.search);
      const redirect = searchParams.get("redirect") || "/";
      router.push(redirect);
    } catch (err: any) {
      showToast(err.response?.data?.message || "Invalid credentials. Please check your inputs.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title={"Welcome Back"}
        subtitle={"Sign in to access your account"}
        breadcrumbs={[{ label: "Login" }]}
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

            {/* LOGIN CARD */}
            <div className="max-w-md mx-auto">
              <Card className="p-8">
                <div className="text-center mb-8">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white mb-4">
                    <Sparkles className="h-8 w-8" />
                  </div>

                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 text-primary text-sm font-semibold mb-4">
                    Login as {selectedRole}
                  </div>

                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    Sign In
                  </h2>

                  <p className="text-muted-foreground">
                    Welcome back! Login as {selectedRole}.
                  </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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

                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        className="rounded border-border text-primary focus:ring-accent/20"
                      />
                      <span className="text-muted-foreground">Remember me</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => setIsForgotOpen(true)}
                      className="text-primary hover:underline font-semibold"
                    >
                      Forgot password?
                    </button>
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
                        Sign In as {selectedRole}
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>
                </form>
              </Card>

              <p className="mt-8 text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link
                  href="/signup"
                  className="text-primary hover:underline font-semibold"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </Container>
      </main>

      <ForgotPasswordModal isOpen={isForgotOpen} onClose={() => setIsForgotOpen(false)} />
    </>
  );
}
