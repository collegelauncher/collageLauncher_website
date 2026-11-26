"use client";

import React, { useState } from "react";
import {
  RiBuildingLine,
  RiMapPinLine,
  RiGlobalLine,
  RiCloseLine,
} from "react-icons/ri";

import {
  useRecommendedColleges,
  useCreateApplication,
  useProfile,
  useMyDocuments,
} from "@/feature/student-dashboard/hooks/useStudentDashboard";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import toast from "react-hot-toast";

const StudentCollegesPage = () => {
  // Apply Now Modal States
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [applyNotes, setApplyNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: profileData } = useProfile();
  const { data: documentsData } = useMyDocuments();
  const createApplicationMutation = useCreateApplication();

  const handleOpenApplyModal = (college) => {
    setSelectedCollege(college);
    setSelectedCourse("");
    setApplyNotes("");
    setApplyModalOpen(true);
  };

  const handleApplySubmit = (e) => {
    e.preventDefault();
    if (!selectedCourse) {
      toast.error("Please select or enter a course");
      return;
    }

    const student = profileData?.student || profileData || {};
    const userId = student?.userId || {};
    const address = student?.address || {};
    const prefs = student?.preferences || {};
    const docsList = documentsData?.documents || documentsData?.data?.data || documentsData?.data || documentsData || [];

    const isProfileComplete = 
      userId?.name && 
      userId?.phone &&
      address?.city && 
      address?.state && 
      address?.country &&
      prefs?.streamInterest && 
      prefs?.budget?.max;

    const requiredDocTypes = ["photo", "id_proof", "marksheet_10", "marksheet_12"];
    const hasRequiredDocs = Array.isArray(docsList) && requiredDocTypes.every(type =>
      docsList.some(d => d.type === type)
    );

    if (!isProfileComplete || !hasRequiredDocs) {
      toast.error("Please complete your profile details and upload all required documents (Photo, Aadhar, 10th and 12th Marksheets) in Profile Settings first.");
      setTimeout(() => {
        window.location.href = "/dashboard/student/profile";
      }, 3000);
      return;
    }

    setIsSubmitting(true);
    const token = localStorage.getItem("accessToken") || "";
    const targetUrl = `http://localhost:3001/application/checkout?collegeSlug=${selectedCollege.slug || ""}&collegeId=${selectedCollege._id}&course=${encodeURIComponent(selectedCourse)}&token=${token}`;
    toast.success("Details verified! Redirecting to payment...");
    setTimeout(() => {
      window.location.href = targetUrl;
    }, 1500);
  };

  // ───────────────────────────────────────────────────────────
  // Backend API
  // GET /student/colleges/ai-recommend
  // ───────────────────────────────────────────────────────────
  const {
    data: collegesData,
    isLoading,
  } = useRecommendedColleges();

  // ───────────────────────────────────────────────────────────
  // Safe Colleges Array
  // ───────────────────────────────────────────────────────────
  const collegeList = Array.isArray(
    collegesData?.colleges
  )
    ? collegesData.colleges
    : Array.isArray(collegesData?.data)
      ? collegesData.data
      : Array.isArray(collegesData)
        ? collegesData
        : [];

  // ───────────────────────────────────────────────────────────
  // Loading
  // ───────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 w-52 bg-gray-200 rounded animate-pulse mb-2" />

          <div className="h-4 w-72 bg-gray-100 rounded animate-pulse" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-52 bg-gray-200 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────
  // Empty State
  // ───────────────────────────────────────────────────────────
  if (collegeList.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Recommended Colleges
          </h1>

          <p className="text-sm text-gray-500 font-medium mt-1">
            Colleges recommended based on your profile
          </p>
        </div>

        <Card className="p-10 text-center rounded-2xl">
          <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <RiBuildingLine className="text-3xl text-gray-400" />
          </div>

          <h3 className="text-lg font-bold text-gray-900">
            No colleges found
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            Complete your profile to get AI based recommendations.
          </p>
        </Card>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────
  // Render
  // ───────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">
          Recommended Colleges
        </h1>

        <p className="text-sm text-gray-500 font-medium mt-1">
          Colleges recommended based on your profile
        </p>
      </div>

      {/* Colleges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        {collegeList.map((college) => (

          <Card
            key={college?._id}
            className="p-5 rounded-2xl border border-gray-100 hover:shadow-lg transition-all duration-300"
          >

            <div className="flex items-start gap-4">

              {/* Icon */}
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center text-blue-600 shrink-0">
                <RiBuildingLine className="text-2xl" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">

                {/* College Name */}
                <h3 className="font-bold text-gray-900 text-base leading-tight">
                  {college?.name || "College"}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-1 text-sm text-gray-500 mt-2">
                  <RiMapPinLine className="text-gray-400 shrink-0" />

                  <span className="truncate">
                    {college?.city || "City"}
                    {college?.state
                      ? `, ${college.state}`
                      : ""}
                  </span>
                </div>

                {/* Website */}
                <div className="flex items-center gap-1 text-sm text-gray-500 mt-2">
                  <RiGlobalLine className="text-gray-400 shrink-0" />

                  {college?.website ? (
                    <a
                      href={college.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate text-blue-600 hover:underline"
                    >
                      {college.website}
                    </a>
                  ) : (
                    <span>
                      Website not available
                    </span>
                  )}
                </div>

                {/* Courses */}
                {Array.isArray(college?.courses) &&
                  college.courses.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">

                      {college.courses
                        .slice(0, 3)
                        .map((course, index) => (
                          <span
                            key={index}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100"
                          >
                            {typeof course === "object" ? course.name : course}
                          </span>
                        ))}
                    </div>
                  )}

                {/* Rating */}
                {college?.rating && (
                  <div className="mt-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 border border-amber-100">
                      ⭐ {college.rating}
                    </span>
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-gray-100 flex justify-end">
                  <Button
                    size="sm"
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-sm hover:shadow transition-all"
                    onClick={() => handleOpenApplyModal(college)}
                  >
                    Apply Now
                  </Button>
                </div>

              </div>
            </div>

          </Card>
        ))}
      </div>

      {/* Apply Now Modal */}
      {applyModalOpen && selectedCollege && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setApplyModalOpen(false)}
          />

          {/* Modal Content */}
          <Card className="relative w-full max-w-lg p-6 rounded-2xl shadow-2xl border border-gray-100 bg-white z-10">
            {/* Close button */}
            <button
              onClick={() => setApplyModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-all"
            >
              <RiCloseLine className="text-xl" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                <RiBuildingLine className="text-2xl" />
              </div>
              <div>
                <h3 className="text-lg font-black text-gray-900 leading-tight">
                  Apply to College
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  {selectedCollege.name}
                </p>
              </div>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-5">
              {/* Course selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Select Course *
                </label>
                {selectedCollege.courses && selectedCollege.courses.length > 0 ? (
                  <select
                    required
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all text-sm font-medium text-gray-700 bg-white"
                  >
                    <option value="">-- Choose a Course --</option>
                    {selectedCollege.courses.map((c, i) => {
                      const courseName = typeof c === 'object' ? c.name : c;
                      return (
                        <option key={i} value={courseName}>
                          {courseName}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    placeholder="e.g. B.Tech Computer Science"
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all text-sm font-medium text-gray-700"
                  />
                )}
              </div>

              {/* Statement / Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Additional Notes / Statement of Purpose
                </label>
                <textarea
                  rows={4}
                  placeholder="Tell us why you want to join this college and course..."
                  value={applyNotes}
                  onChange={(e) => setApplyNotes(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all text-sm font-medium text-gray-700 resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 justify-end pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setApplyModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all"
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default StudentCollegesPage;