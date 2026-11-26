"use client";

import React from "react";
import Link from "next/link";
import { RiBook2Line, RiAddLine, RiEditLine, RiDeleteBin6Line } from "react-icons/ri";
import { useCollegeCourses, useDeleteCollegeCourse } from "../../hooks/useCollegeCourses";
import { toast } from "react-hot-toast";

const CollegeCoursesPage = () => {
  const { data: courses, isLoading } = useCollegeCourses();
  const { mutate: deleteCourse, isPending: isDeleting } = useDeleteCollegeCourse();

  const handleDelete = (index, courseName) => {
    if (window.confirm(`Are you sure you want to delete the course "${courseName}"?`)) {
      deleteCourse(index, {
        onSuccess: () => {
          toast.success("Course deleted successfully!");
        },
        onError: (err) => {
          console.error("Failed to delete course:", err);
          toast.error("Failed to delete course. Please try again.");
        }
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-4" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Courses
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Manage your college courses and programs
          </p>
        </div>
        {courses && courses.length > 0 && (
          <Link
            href="/dashboard/college/courses/add"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-all hover:shadow-md"
          >
            <RiAddLine className="text-lg" />
            Add Course
          </Link>
        )}
      </div>

      {courses && courses.length > 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Course Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Fees
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Seats
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Mode
                </th>
                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {courses.map((course, index) => (
                <tr key={index} className="hover:bg-gray-50/80 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 mr-3">
                        <RiBook2Line className="text-sm" />
                      </div>
                      <span className="font-semibold text-gray-900">{course.name || "N/A"}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                    {course.duration || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">
                    ₹{course.fees?.toLocaleString() || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                    {course.seats || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-gray-100 text-gray-700">
                      {course.mode?.replace("_", " ") || "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-semibold">
                    <div className="flex items-center justify-center gap-2.5">
                      <Link
                        href={`/dashboard/college/courses/${index}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 rounded-lg text-xs transition-all"
                        title="Edit Course"
                      >
                        <RiEditLine className="text-xs" /> Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(index, course.name)}
                        disabled={isDeleting}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-lg text-xs transition-all disabled:opacity-50"
                        title="Delete Course"
                      >
                        <RiDeleteBin6Line className="text-xs" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100 shadow-sm max-w-2xl mx-auto">
          <RiBook2Line className="text-5xl text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-semibold mb-6">No courses have been added to your catalog yet.</p>
          <Link
            href="/dashboard/college/courses/add"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            <RiAddLine className="text-lg" />
            Add Your First Course
          </Link>
        </div>
      )}
    </div>
  );
};

export default CollegeCoursesPage;