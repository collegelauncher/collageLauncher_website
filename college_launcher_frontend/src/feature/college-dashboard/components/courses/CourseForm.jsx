"use client";

import React, { useState, useEffect } from "react";
import { Save, ArrowLeft } from "lucide-react";
import Link from "next/link";

export const CourseForm = ({ initialData, onSubmit, isLoading, isEdit = false }) => {
  const [formData, setFormData] = useState({
    name: "",
    duration: "",
    fees: "",
    seats: "",
    mode: "full_time",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        duration: initialData.duration || "",
        fees: initialData.fees || "",
        seats: initialData.seats || "",
        mode: initialData.mode || "full_time",
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Course name is required";
    if (!formData.duration.trim()) newErrors.duration = "Duration is required";
    if (!formData.fees || Number(formData.fees) <= 0) newErrors.fees = "Valid fee amount is required";
    if (!formData.seats || Number(formData.seats) <= 0) newErrors.seats = "Valid seat count is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit({
      ...formData,
      fees: Number(formData.fees),
      seats: Number(formData.seats),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
        <Link
          href="/dashboard/college/courses"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 font-semibold transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Courses
        </Link>
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
          {isEdit ? "Edit Course" : "New Course"}
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Course Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Bachelor of Technology in Computer Science"
            className={`block w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
              errors.name ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : "border-gray-200"
            }`}
          />
          {errors.name && <p className="mt-1.5 text-xs text-red-500 font-semibold">{errors.name}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Duration
            </label>
            <input
              type="text"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              placeholder="e.g. 4 Years"
              className={`block w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                errors.duration ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : "border-gray-200"
              }`}
            />
            {errors.duration && <p className="mt-1.5 text-xs text-red-500 font-semibold">{errors.duration}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Study Mode
            </label>
            <select
              name="mode"
              value={formData.mode}
              onChange={handleChange}
              className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            >
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="online">Online</option>
              <option value="distance">Distance</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Annual Fees (INR)
            </label>
            <input
              type="number"
              name="fees"
              value={formData.fees}
              onChange={handleChange}
              placeholder="e.g. 120000"
              className={`block w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                errors.fees ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : "border-gray-200"
              }`}
            />
            {errors.fees && <p className="mt-1.5 text-xs text-red-500 font-semibold">{errors.fees}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Available Seats
            </label>
            <input
              type="number"
              name="seats"
              value={formData.seats}
              onChange={handleChange}
              placeholder="e.g. 60"
              className={`block w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                errors.seats ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : "border-gray-200"
              }`}
            />
            {errors.seats && <p className="mt-1.5 text-xs text-red-500 font-semibold">{errors.seats}</p>}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end pt-6 border-t border-gray-100 gap-3">
        <Link
          href="/dashboard/college/courses"
          className="px-4 py-2 border border-gray-200 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold text-sm transition-all"
        >
          <Save className="h-4 w-4" />
          {isLoading ? "Saving..." : "Save Course"}
        </button>
      </div>
    </form>
  );
};

export default CourseForm;
