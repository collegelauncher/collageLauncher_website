"use client";

import React, {
    useMemo,
    useState,
} from "react";

import {
    RiSearchLine,
    RiMapPinLine,
    RiBuildingLine,
    RiStarSmileLine,
    RiScales3Line,
    RiCloseLine,
} from "react-icons/ri";

import {
    useCollegeSearch,
    useCompareColleges,
    useCreateApplication,
    useProfile,
    useMyDocuments,
} from "@/feature/student-dashboard/hooks/useStudentDashboard";

import Card from "@/shared/components/ui/Card";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import toast from "react-hot-toast";

const StudentCollegeSearchPage = () => {
    // ───────────────────────────────────────────────────────────
    // Filters
    // ───────────────────────────────────────────────────────────
    const [filters, setFilters] =
        useState({
            search: "",
            city: "",
            state: "",
            course: "",
        });

    // ───────────────────────────────────────────────────────────
    // Compare IDs
    // ───────────────────────────────────────────────────────────
    const [selectedIds, setSelectedIds] =
        useState([]);

    // ───────────────────────────────────────────────────────────
    // Apply Now Modal States
    // ───────────────────────────────────────────────────────────
    const [applyModalOpen, setApplyModalOpen] = useState(false);
    const [selectedCollege, setSelectedCollege] = useState(null);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [applyNotes, setApplyNotes] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // ───────────────────────────────────────────────────────────
    // Mutation Hook
    // ───────────────────────────────────────────────────────────
    const createApplicationMutation = useCreateApplication();
    const { data: profileData } = useProfile();
    const { data: documentsData } = useMyDocuments();

    // ───────────────────────────────────────────────────────────
    // Search API
    // ───────────────────────────────────────────────────────────
    const {
        data: collegesData,
        isLoading,
    } = useCollegeSearch(filters);

    // ───────────────────────────────────────────────────────────
    // Safe Colleges
    // ───────────────────────────────────────────────────────────
    const colleges =
        collegesData?.colleges ||
        collegesData ||
        [];

    // ───────────────────────────────────────────────────────────
    // Compare API
    // ───────────────────────────────────────────────────────────
    const compareParams =
        selectedIds.length > 1
            ? selectedIds.join(",")
            : null;

    const {
        data: compareData,
    } = useCompareColleges(
        compareParams
    );

    const compareColleges =
        compareData?.colleges ||
        compareData ||
        [];

    // ───────────────────────────────────────────────────────────
    // Toggle Compare
    // ───────────────────────────────────────────────────────────
    const toggleCompare = (id) => {
        setSelectedIds((prev) => {
            if (prev.includes(id)) {
                return prev.filter(
                    (x) => x !== id
                );
            }

            if (prev.length >= 3) {
                return prev;
            }

            return [...prev, id];
        });
    };

    // ───────────────────────────────────────────────────────────
    // Handlers
    // ───────────────────────────────────────────────────────────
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
    // UI
    // ───────────────────────────────────────────────────────────
    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                    College Search
                </h1>

                <p className="text-sm text-gray-500 mt-1">
                    Search & compare colleges
                </p>
            </div>

            {/* Filters */}
            <Card className="p-5 rounded-2xl border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    <Input
                        placeholder="Search college..."
                        value={filters.search}
                        onChange={(e) =>
                            setFilters((p) => ({
                                ...p,
                                search:
                                    e.target.value,
                            }))
                        }
                    />

                    <Input
                        placeholder="City"
                        value={filters.city}
                        onChange={(e) =>
                            setFilters((p) => ({
                                ...p,
                                city:
                                    e.target.value,
                            }))
                        }
                    />

                    <Input
                        placeholder="State"
                        value={filters.state}
                        onChange={(e) =>
                            setFilters((p) => ({
                                ...p,
                                state:
                                    e.target.value,
                            }))
                        }
                    />

                    <Input
                        placeholder="Course"
                        value={filters.course}
                        onChange={(e) =>
                            setFilters((p) => ({
                                ...p,
                                course:
                                    e.target.value,
                            }))
                        }
                    />
                </div>
            </Card>

            {/* Compare */}
            {compareColleges.length > 1 && (
                <Card className="p-5 rounded-2xl border border-gray-100 overflow-x-auto">
                    <div className="flex items-center gap-2 mb-5">
                        <RiScales3Line className="text-xl text-blue-600" />

                        <h3 className="font-bold text-gray-900">
                            Compare Colleges
                        </h3>
                    </div>

                    <table className="w-full min-w-[700px] border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100">
                                <th className="text-left py-3 text-sm font-bold text-gray-700">
                                    Field
                                </th>

                                {compareColleges.map(
                                    (college) => (
                                        <th
                                            key={
                                                college._id
                                            }
                                            className="text-left py-3 text-sm font-bold text-gray-900"
                                        >
                                            {
                                                college.name
                                            }
                                        </th>
                                    )
                                )}
                            </tr>
                        </thead>

                        <tbody>
                            <tr className="border-b border-gray-100">
                                <td className="py-3 text-sm font-medium text-gray-600">
                                    Location
                                </td>

                                {compareColleges.map(
                                    (college) => (
                                        <td
                                            key={
                                                college._id
                                            }
                                            className="py-3 text-sm text-gray-700"
                                        >
                                            {
                                                college.city
                                            }
                                            ,{" "}
                                            {
                                                college.state
                                            }
                                        </td>
                                    )
                                )}
                            </tr>

                            <tr className="border-b border-gray-100">
                                <td className="py-3 text-sm font-medium text-gray-600">
                                    Rating
                                </td>

                                {compareColleges.map(
                                    (college) => (
                                        <td
                                            key={
                                                college._id
                                            }
                                            className="py-3 text-sm text-gray-700"
                                        >
                                            ⭐{" "}
                                            {college.rating ||
                                                "N/A"}
                                        </td>
                                    )
                                )}
                            </tr>

                            <tr>
                                <td className="py-3 text-sm font-medium text-gray-600">
                                    Website
                                </td>

                                {compareColleges.map(
                                    (college) => (
                                        <td
                                            key={
                                                college._id
                                            }
                                            className="py-3 text-sm text-blue-600"
                                        >
                                            {
                                                college.website ||
                                                "N/A"
                                            }
                                        </td>
                                    )
                                )}
                            </tr>
                        </tbody>
                    </table>
                </Card>
            )}

            {/* Results */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {[1, 2, 3, 4, 5, 6].map(
                        (i) => (
                            <div
                                key={i}
                                className="h-60 rounded-2xl bg-gray-200 animate-pulse"
                            />
                        )
                    )}
                </div>
            ) : colleges.length === 0 ? (
                <Card className="p-10 rounded-2xl text-center">
                    <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                        <RiSearchLine className="text-3xl text-gray-400" />
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">
                        No colleges found
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                        Try changing filters
                    </p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {colleges.map((college) => {
                        const selected =
                            selectedIds.includes(
                                college._id
                            );

                        return (
                            <Card
                                key={college._id}
                                className="p-5 rounded-2xl border border-gray-100 hover:shadow-lg transition-all duration-300"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                                        <RiBuildingLine className="text-2xl" />
                                    </div>

                                    <button
                                        onClick={() =>
                                            toggleCompare(
                                                college._id
                                            )
                                        }
                                        className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all ${selected
                                            ? "bg-blue-600 text-white border-blue-600"
                                            : "bg-white text-gray-600 border-gray-200"
                                            }`}
                                    >
                                        {selected
                                            ? "Selected"
                                            : "Compare"}
                                    </button>
                                </div>

                                <div className="mt-4">
                                    <h3 className="font-bold text-gray-900 text-lg">
                                        {college.name}
                                    </h3>

                                    <div className="flex items-center gap-1 text-sm text-gray-500 mt-2">
                                        <RiMapPinLine />

                                        {college.city},{" "}
                                        {college.state}
                                    </div>

                                    {college.website && (
                                        <p className="text-sm text-blue-600 mt-2 truncate">
                                            {
                                                college.website
                                            }
                                        </p>
                                    )}

                                    {college.rating && (
                                        <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700 border border-amber-100 text-xs font-bold">
                                            <RiStarSmileLine />

                                            {
                                                college.rating
                                            }
                                        </div>
                                    )}

                                    {college.courses
                                        ?.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mt-4">
                                                {college.courses
                                                    .slice(0, 3)
                                                    .map(
                                                        (
                                                            course,
                                                            index
                                                        ) => (
                                                            <span
                                                                key={
                                                                    index
                                                                }
                                                                className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 text-xs font-semibold"
                                                            >
                                                                {
                                                                    typeof course === "object" ? course.name : course
                                                                }
                                                            </span>
                                                        )
                                                    )}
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
                            </Card>
                        );
                    })}
                </div>
            )}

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

export default StudentCollegeSearchPage;