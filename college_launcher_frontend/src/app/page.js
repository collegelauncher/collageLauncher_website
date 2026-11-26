"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { storage } from "@/utils/storage";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = storage.getAccessToken();
    if (token) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="animate-pulse text-gray-400 font-medium">Redirecting...</div>
    </div>
  );
}
