 "use client";

import { usePathname } from "next/navigation";

export function PageWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  return <main className={`flex-1 w-full ${isHomePage ? "" : "pt-0"}`}>{children}</main>;
}
