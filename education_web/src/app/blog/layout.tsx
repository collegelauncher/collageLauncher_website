import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog & Articles | CollegeLauncher",
  description: "Read the latest articles on colleges, courses, admissions, exams, and career guidance from CollegeLauncher experts.",
  keywords: "college blog, career guidance, admission tips, exam updates, education news India",
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
