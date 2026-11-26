export interface Exam {
  id: number;
  slug: string;
  name: string;
  fullName: string;
  description: string;
  image: string;
  category: "engineering" | "medical" | "management" | "law" | "general";
  conductingBody: string;
  examLevel: "National" | "State" | "University" | "Institute";
  frequency: "Annual" | "Biannual" | "Once" | "Monthly";
  applicationFee: string;
  eligibility: string[];
  syllabus: string[];
  importantDates: { label: string; date: string }[];
  website: string;
  rating: number;
  reviews: number;
}
export interface ExamFilters { category: string; level: string; search: string; }