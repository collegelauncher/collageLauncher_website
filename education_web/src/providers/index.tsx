"use client";

import { ApplicationProvider } from "@/context/ApplicationContext";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ui/Toast";
import { CollegeCompareProvider } from "@/features/colleges/components/CollegeCompare";
import { QueryProvider } from "./QueryProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <AuthProvider>
        <ApplicationProvider>
          <CollegeCompareProvider>
            <ToastProvider>
              {children}
            </ToastProvider>
          </CollegeCompareProvider>
        </ApplicationProvider>
      </AuthProvider>
    </QueryProvider>
  );
}
