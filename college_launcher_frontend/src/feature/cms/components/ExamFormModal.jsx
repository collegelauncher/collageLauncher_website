"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Card from "@/shared/components/ui/Card";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import { RiCloseLine, RiSaveLine, RiDeleteBinLine, RiAddLine } from "react-icons/ri";

const ExamFormModal = ({ isOpen, onClose, initialData = null, onSubmit, loading = false }) => {
  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm();
  const [importantDates, setImportantDates] = useState([]);

  useEffect(() => {
    if (initialData) {
      setValue("name", initialData.name || "");
      setValue("slug", initialData.slug || "");
      setValue("fullName", initialData.fullName || "");
      setValue("description", initialData.description || "");
      setValue("conductingBody", initialData.conductingBody || "");
      setValue("category", initialData.category || "engineering");
      setValue("examLevel", initialData.examLevel || "National");
      setValue("frequency", initialData.frequency || "Annual");
      setValue("applicationFee", initialData.applicationFee || "Free");
      setValue("website", initialData.website || "");
      setValue("rating", initialData.rating || 0);
      setValue("reviews", initialData.reviews || 0);
      setValue("eligibility", initialData.eligibility ? initialData.eligibility.join(", ") : "");
      setValue("syllabus", initialData.syllabus ? initialData.syllabus.join(", ") : "");
      setImportantDates(initialData.importantDates || []);
    } else {
      reset({
        name: "",
        slug: "",
        fullName: "",
        description: "",
        conductingBody: "",
        category: "engineering",
        examLevel: "National",
        frequency: "Annual",
        applicationFee: "",
        website: "",
        rating: 0,
        reviews: 0,
        eligibility: "",
        syllabus: ""
      });
      setImportantDates([]);
    }
  }, [initialData, setValue, reset, isOpen]);

  if (!isOpen) return null;

  const handleFormSubmit = (data) => {
    const payload = {
      name: data.name,
      slug: data.slug,
      fullName: data.fullName,
      description: data.description,
      conductingBody: data.conductingBody,
      category: data.category,
      examLevel: data.examLevel,
      frequency: data.frequency,
      applicationFee: data.applicationFee,
      website: data.website,
      rating: parseFloat(data.rating) || 0,
      reviews: parseInt(data.reviews) || 0,
      eligibility: data.eligibility ? data.eligibility.split(",").map(s => s.trim()).filter(Boolean) : [],
      syllabus: data.syllabus ? data.syllabus.split(",").map(s => s.trim()).filter(Boolean) : [],
      importantDates: importantDates.filter(d => d.label.trim() && d.date.trim())
    };
    onSubmit(payload, initialData?._id || initialData?.id);
  };

  const handleAddDate = () => {
    setImportantDates([...importantDates, { label: "", date: "" }]);
  };

  const handleRemoveDate = (index) => {
    setImportantDates(importantDates.filter((_, i) => i !== index));
  };

  const handleDateChange = (index, field, value) => {
    const updated = [...importantDates];
    updated[index] = { ...updated[index], [field]: value };
    setImportantDates(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-3xl p-0 overflow-hidden shadow-2xl border-none max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-xl font-black text-gray-900">{initialData ? "Edit Entrance Exam" : "Create Entrance Exam"}</h2>
            <p className="text-xs text-gray-500 font-medium mt-1">Fill in the exam details & eligibility criteria</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-y-auto p-6 bg-gray-50/30 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Exam Abbreviation / Name" placeholder="e.g. JEE Main" required {...register("name", { required: true })} />
            <Input label="Slug" placeholder="e.g. jee-main" required {...register("slug", { required: true })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Full Name" placeholder="e.g. Joint Entrance Examination" required {...register("fullName", { required: true })} />
            <Input label="Conducting Body" placeholder="e.g. National Testing Agency (NTA)" required {...register("conductingBody", { required: true })} />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700 block">Description</label>
            <textarea 
              {...register("description", { required: true })}
              rows={3}
              placeholder="Provide a brief description of the entrance exam..."
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 block">Category</label>
              <select {...register("category")} className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="engineering">Engineering</option>
                <option value="medical">Medical</option>
                <option value="management">Management</option>
                <option value="law">Law</option>
                <option value="general">General / Other</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 block">Exam Level</label>
              <select {...register("examLevel")} className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="National">National</option>
                <option value="State">State</option>
                <option value="University">University</option>
                <option value="Institute">Institute</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 block">Frequency</label>
              <select {...register("frequency")} className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="Annual">Annual</option>
                <option value="Biannual">Biannual</option>
                <option value="Once">Once</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Application Fee" placeholder="e.g. ₹1000 for General / OBC" {...register("applicationFee")} />
            <Input label="Official Website" placeholder="e.g. https://jeemain.nta.nic.in" {...register("website")} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Initial Rating (0 - 5)" type="number" step="0.1" min="0" max="5" placeholder="4.5" {...register("rating")} />
            <Input label="Total Reviews" type="number" placeholder="124" {...register("reviews")} />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700 block">Eligibility Criteria (Comma separated)</label>
            <textarea 
              {...register("eligibility")}
              rows={2}
              placeholder="e.g. Passed 10+2 with Physics, Mathematics, Chemistry; Min 75% marks"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700 block">Syllabus Overview (Comma separated)</label>
            <textarea 
              {...register("syllabus")}
              rows={2}
              placeholder="e.g. Physics, Chemistry, Mathematics"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Important Dates section */}
          <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-200/60">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-800">Important Dates</label>
              <button
                type="button"
                onClick={handleAddDate}
                className="text-xs font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1 border border-primary-200 bg-white px-2.5 py-1.5 rounded-lg shadow-sm"
              >
                <RiAddLine /> Add Date
              </button>
            </div>

            {importantDates.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No dates added yet.</p>
            ) : (
              <div className="space-y-3">
                {importantDates.map((dateObj, index) => (
                  <div key={index} className="flex gap-3 items-end">
                    <div className="flex-1">
                      <Input
                        label={index === 0 ? "Label" : ""}
                        placeholder="e.g. Registration Starts"
                        value={dateObj.label}
                        onChange={(e) => handleDateChange(index, "label", e.target.value)}
                        required
                      />
                    </div>
                    <div className="flex-1">
                      <Input
                        label={index === 0 ? "Date Description" : ""}
                        placeholder="e.g. Dec 24, 2025"
                        value={dateObj.date}
                        onChange={(e) => handleDateChange(index, "date", e.target.value)}
                        required
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveDate(index)}
                      className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition-colors h-9 flex items-center justify-center border border-rose-100 mb-0.5"
                    >
                      <RiDeleteBinLine />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" loading={loading} className="flex-1 shadow-lg shadow-blue-100 bg-primary-600 hover:bg-primary-700 text-white">
              <RiSaveLine /> {initialData ? "Update Exam" : "Create Exam"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default ExamFormModal;
