"use client";

import React from "react";
import { useAddCollegeCourse } from "@/feature/college-dashboard/hooks/useCollegeCourses";
import { CourseForm } from "@/feature/college-dashboard/components/courses/CourseForm";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

export default function AddCoursePage() {
  const router = useRouter();
  const { mutate: addCourse, isPending } = useAddCollegeCourse();

  const handleSubmit = (data) => {
    addCourse(data, {
      onSuccess: () => {
        toast.success("Course added successfully!");
        router.push("/dashboard/college/courses");
      },
      onError: (error) => {
        console.error("Failed to add course:", error);
        toast.error("Failed to add course. Please try again.");
      },
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">
          Add New Course
        </h1>
        <p className="text-sm text-gray-500 font-medium mt-1">
          Create and publish a new course or educational program for applicants
        </p>
      </div>

      <CourseForm onSubmit={handleSubmit} isLoading={isPending} />
    </div>
  );
}
