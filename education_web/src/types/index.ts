export interface User {
   id: string;
   phone: string;
   name: string;
   email: string;
   avatar?: string;
   role?: string;
   dateOfBirth?: string;
   address?: string;
   fatherName?: string;
   motherName?: string;
   guardianPhone?: string;
   aadharNumber?: string;
   district?: string;
   profileCompleted: boolean;
   qualification?: string;
   createdAt: string;
   updatedAt: string;
 }

export interface Document {
  id: string;
  userId: string;
  type: DocumentType;
  name: string;
  url: string;
  status: "pending" | "verified" | "rejected";
  uploadedAt: string;
  file?: File;
}

export type DocumentType =
  | "photo"
  | "aadhar"
  | "10th_marksheet"
  | "12th_marksheet"
  | "income_cert"
  | "domicile"
  | "category_cert"
  | "other";

export interface College {
  id: number;
  dbId?: string;
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  image: string;
  logo?: string;
  bannerImage?: string;
  location: string;
  city: string;
  state: string;
  country: string;
  type: "Public" | "Private";
  category: string;
  founded: number;
  students: number;
  internationalStudents: number;
  courses: number;
  rating: number;
  ranking: number;
  facilities: string[];
  highlights: string[];
  admissionRequirements: string[];
  applicationDeadline: string;
   tuitionFee: { domestic: string; international: string };
   exams?: string[]; // Exams accepted for admission
   website?: string;
   email?: string;
   phone?: string;
   genderAccepted?: string;
   totalFaculty?: number;
   campusSize?: string;
   affiliatedUniversity?: string;
   accreditation?: string[];
   // Extended fields for homepage
   shortName?: string;
   shortNameColor?: string;
   displayedCourses?: string[];
   badgeColor?: string;
   reviews?: number; // Number of reviews
 }

export interface Course {
  id: number;
  slug: string;
  title: string;
  description: string;
  shortDescription: string;
  image: string;
  bannerImage?: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Expert";
  price: number;
  duration: string;
  lessons: number;
  students: number;
  language: string;
  instructor: {
    name: string;
    image: string;
    title?: string;
  };
  rating: number;
  reviews: number;
  curriculum?: string[];
  requirements?: string[];
  objectives?: string[];
  whatYouLearn?: string[];
  features?: string[];
  originalPrice?: number;
}

export interface Application {
  id: string;
  userId: string;
  colleges: College[];
  selectedCourse?: string;
  status: ApplicationStatus;
  documents: Document[];
  paymentStatus: PaymentStatus;
  paymentId?: string;
  amount: number;
  applicationFee: number;
  serviceFee: number;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationStatus = "draft" | "pending" | "submitted" | "accepted" | "rejected";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface ApplicationDraft {
  selectedColleges: number[];
  selectedCourse?: string;
  userDetails?: Partial<User>;
  documents?: Document[];
}

export interface NewsArticle {
  id: number | string;
  slug?: string;
  title: string;
  description?: string;
  image: string;
  category: string;
  categoryBadge: "blue" | "green" | "yellow" | "red" | "purple" | "white";
  date: string;
  readTime: string;
}

export interface FilterOption {
  label: string;
  options: string[];
}