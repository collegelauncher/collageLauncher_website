"use client";

import React, { ReactNode, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { GraduationCap, Mail, Lock, Loader2, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useApplication } from "@/context/ApplicationContext";

export default function ApplicationLayout({ children }: { children: ReactNode }) {
  const { user, loginWithEmail, isLoading: authLoading } = useAuth();
  const { showToast } = useToast();
  const { isLoginModalOpen, setLoginModalOpen } = useApplication();
  const pathname = usePathname();
  const router = useRouter();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const isSuccessPage = pathname === "/application/success";

  // Open inline login modal if the user is unauthenticated and not on the success page
  useEffect(() => {
    if (!authLoading && !user && !isSuccessPage) {
      setLoginModalOpen(true);
    } else if (user) {
      setLoginModalOpen(false);
    }
  }, [user, authLoading, isSuccessPage]);

  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      showToast("Please fill in all fields", "error");
      return;
    }
    setIsLoggingIn(true);
    try {
      await loginWithEmail(loginEmail, loginPassword, "student");
      showToast("Logged in successfully!", "success");
      setLoginModalOpen(false);
    } catch (err: any) {
      showToast(err.response?.data?.message || "Invalid credentials. Please check your inputs.", "error");
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      {children}

      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            {/* Allow closing modal: checkout closes inline, other stages redirect to Home */}
            <button
              onClick={() => {
                setLoginModalOpen(false);
                if (pathname !== "/application/checkout") {
                  router.push("/");
                }
              }}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              aria-label="Close login modal"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="text-center mb-6">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-3">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Sign In Required</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Please sign in to proceed with your college application
              </p>
            </div>
            <form onSubmit={handleInlineLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-10 rounded-lg border border-input bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-10 rounded-lg border border-input bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={isLoggingIn}
                className="w-full h-10 mt-2"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Signing In...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
