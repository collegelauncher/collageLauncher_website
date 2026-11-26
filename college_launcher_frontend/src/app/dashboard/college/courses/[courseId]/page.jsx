"use client";

import React, { use } from "react";
import { useCollegeCourses, useUpdateCollegeCourse } from "@/feature/college-dashboard/hooks/useCollegeCourses";
import { CourseForm } from "@/feature/college-dashboard/components/courses/CourseForm";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

export default function EditCoursePage({ params }) {
  // Unwrap params using React.use() in Next.js 16/19
  const resolvedParams = use(params);
  const courseId = resolvedParams.courseId;
  const index = parseInt(courseId, 10);

  const router = useRouter();
  const { data: courses = [], isLoading: isCoursesLoading } = useCollegeCourses();
  const { mutate: updateCourse, isPending: isUpdating } = useUpdateCollegeCourse();

  const selectedCourse = courses[index];

  const handleSubmit = (data) => {
    updateCourse(
      { index, data },
      {
        onSuccess: () => {
          toast.success("Course updated successfully!");
          router.push("/dashboard/college/courses");
        },
        onError: (error) => {
          console.error("Failed to update course:", error);
          toast.error("Failed to update course. Please try again.");
        },
      }
    );
  };

  if (isCoursesLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-64 mb-6" />
          <div className="h-64 bg-gray-200 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!selectedCourse) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-gray-100 shadow-sm max-w-2xl">
        <p className="text-gray-500 font-semibold mb-4">Course not found or invalid course ID</p>
        <button
          onClick={() => router.push("/dashboard/college/courses")}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm"
        >
          Back to Courses
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">
          Edit Course details
        </h1>
        <p className="text-sm text-gray-500 font-medium mt-1">
          Update pricing, seat counts, durations, and details for {selectedCourse.name}
        </p>
      </div>

      <CourseForm
        initialData={selectedCourse}
        onSubmit={handleSubmit}
        isLoading={isUpdating}
        isEdit={true}
      />
    </div>
  );
}
