import DashboardLayout from "@/shared/layout/DashboardLayout";
import DashboardGuard from "@/feature/auth/component/DashboardGuard";

export default function Layout({ children }) {
  return (
    <DashboardLayout>
      <DashboardGuard>
        {children}
      </DashboardGuard>
    </DashboardLayout>
  );
}