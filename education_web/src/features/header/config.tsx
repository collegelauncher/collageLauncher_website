"use client";

import type { ReactElement, ElementType } from "react";
import {
  Home,
  Settings,
  Briefcase,
  Stethoscope,
  FlaskConical,
  BarChart3,
  Scale,
  Grid3x3,
  GraduationCap,
  BookOpen,
  Users,
  FileText,
  Globe,
  ArrowRight
} from "lucide-react";

export interface NavItem {
  label: string;
  hasDropdown: boolean;
  icon: ElementType;  // Store the component type, not an element
  active?: boolean;
  dropdownLinks?: {
    label: string;
    href: string;
    icon?: ElementType;  // Component type
    description?: string;
  }[];
}

export const NAVBAR_ITEMS: NavItem[] = [
  {
    label: "Home",
    hasDropdown: false,
    active: true,
    icon: Home,
  },
  {
    label: "Engineering",
    hasDropdown: true,
    icon: Settings,
    dropdownLinks: [
      { label: "Engineering Colleges", href: "/engineering", icon: GraduationCap, description: "Top engineering institutions" },
      { label: "Engineering Courses", href: "/top-courses?category=engineering", icon: BookOpen, description: "B.Tech, M.Tech & more" },
      { label: "Entrance Exams", href: "/entrance-exams?category=engineering", icon: FileText, description: "JEE, GATE info" },
    ],
  },
  {
    label: "Management",
    hasDropdown: true,
    icon: Briefcase,
    dropdownLinks: [
      { label: "MBA Colleges", href: "/management", icon: GraduationCap, description: "Top B-schools" },
      { label: "Management Courses", href: "/top-courses?category=management", icon: BookOpen, description: "MBA, BBA & more" },
      { label: "Entrance Exams", href: "/entrance-exams?category=management", icon: FileText, description: "CAT, XAT info" },
    ],
  },
  {
    label: "Medical",
    hasDropdown: true,
    icon: Stethoscope,
    dropdownLinks: [
      { label: "Medical Colleges", href: "/medical", icon: GraduationCap, description: "Top medical colleges" },
      { label: "Medical Courses", href: "/top-courses?category=medical", icon: BookOpen, description: "MBBS, MD & more" },
      { label: "Entrance Exams", href: "/entrance-exams?category=medical", icon: FileText, description: "NEET info" },
    ],
  },
  {
    label: "Science",
    hasDropdown: true,
    icon: FlaskConical,
    dropdownLinks: [
      { label: "Science Colleges", href: "/science", icon: GraduationCap, description: "Pure & applied science" },
      { label: "Science Courses", href: "/top-courses?category=science", icon: BookOpen, description: "B.Sc, M.Sc & more" },
      { label: "Research Opportunities", href: "/research", icon: FileText, description: "Scientific research" },
    ],
  },
  {
    label: "Commerce",
    hasDropdown: true,
    icon: BarChart3,
    dropdownLinks: [
      { label: "Commerce Colleges", href: "/commerce", icon: GraduationCap, description: "Top commerce institutes" },
      { label: "Commerce Courses", href: "/top-courses?category=commerce", icon: BookOpen, description: "B.Com, M.Com & more" },
      { label: "Professional Courses", href: "/top-courses?category=ca-cs", icon: FileText, description: "CA, CS, CMA" },
    ],
  },
  {
    label: "Go Abroad",
    hasDropdown: true,
    icon: Scale,
    dropdownLinks: [
      { label: "Study Abroad", href: "/go-abroad", icon: Globe, description: "International universities" },
      { label: "IELTS Preparation", href: "/ielts-material", icon: BookOpen, description: "English proficiency" },
      { label: "Scholarships", href: "/scholarships", icon: FileText, description: "Funding options" },
      { label: "Visa Guidance", href: "/visa", icon: Users, description: "Application support" },
    ],
  },
  {
    label: "More",
    hasDropdown: true,
    icon: Grid3x3,
    dropdownLinks: [
      { label: "All Colleges", href: "/colleges", icon: GraduationCap, description: "Browse all institutions" },
      { label: "All Courses", href: "/top-courses", icon: BookOpen, description: "Explore all courses" },
      { label: "Entrance Exams", href: "/entrance-exams", icon: FileText, description: "Exam information" },
      { label: "Education Boards", href: "/boards", icon: Users, description: "School & college boards" },
      { label: "News & Articles", href: "/news", icon: FileText, description: "Latest updates" },
      { label: "Contact Us", href: "/contact", icon: Users, description: "Get in touch" },
    ],
  },
];
