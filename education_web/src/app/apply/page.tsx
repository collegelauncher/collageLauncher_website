"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApplication } from "@/context/ApplicationContext";
import { useAuth } from "@/context/AuthContext";

export default function ApplyPage() {
  const router = useRouter();
  const { setAdmissionOpen } = useApplication();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login?redirect=%2Fapply");
    } else {
      setAdmissionOpen(true);
      router.replace("/");
    }
  }, [isAuthenticated, setAdmissionOpen, router]);

  return null;
}
