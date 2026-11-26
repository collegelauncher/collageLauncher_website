"use client";

import React, { useState } from "react";

import {
    RiTeamLine,
    RiCalendarLine,
    RiTimeLine,
    RiUserSmileLine,
    RiVideoChatLine,
} from "react-icons/ri";

import {
    useMyCounselor,
    useBookCounseling,
} from "@/feature/student-dashboard/hooks/useStudentDashboard";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";

import toast from "react-hot-toast";

const StudentCounselingPage = () => {
    // ───────────────────────────────────────────────────────────
    // APIs
    // ───────────────────────────────────────────────────────────
    const {
        data: counselorData,
        isLoading,
    } = useMyCounselor();

    const bookCounselingM =
        useBookCounseling();

    // ───────────────────────────────────────────────────────────
    // Safe Data
    // ───────────────────────────────────────────────────────────
    const counselor =
        counselorData?.counselor ||
        (Array.isArray(counselorData?.data?.data)
            ? counselorData.data.data[0]
            : null) ||
        counselorData?.data ||
        counselorData ||
        null;

    // ───────────────────────────────────────────────────────────
    // States
    // ───────────────────────────────────────────────────────────
    const [date, setDate] =
        useState("");

    const [time, setTime] =
        useState("");

    // ───────────────────────────────────────────────────────────
    // Book
    // ───────────────────────────────────────────────────────────
    const handleBooking = () => {
        if (!date || !time) {
            return toast.error(
                "Please select date & time"
            );
        }

        bookCounselingM.mutate(
            {
                counselorId:
                    counselor?._id,
                date,
                time,
            },
            {
                onSuccess: () => {
                    toast.success(
                        "Counseling booked successfully"
                    );

                    setDate("");
                    setTime("");
                },

                onError: (err) => {
                    toast.error(
                        err?.response?.data
                            ?.message ||
                        "Booking failed"
                    );
                },
            }
        );
    };

    // ───────────────────────────────────────────────────────────
    // Loading
    // ───────────────────────────────────────────────────────────
    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="h-8 w-52 bg-gray-200 rounded animate-pulse" />

                <div className="h-80 bg-gray-200 rounded-2xl animate-pulse" />
            </div>
        );
    }

    // ───────────────────────────────────────────────────────────
    // Empty
    // ───────────────────────────────────────────────────────────
    if (!counselor) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                        Counseling
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Book a counseling session
                    </p>
                </div>

                <Card className="p-10 rounded-2xl text-center">
                    <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                        <RiTeamLine className="text-3xl text-gray-400" />
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">
                        No counselor assigned
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                        Counselor information not available yet.
                    </p>
                </Card>
            </div>
        );
    }

    // ───────────────────────────────────────────────────────────
    // UI
    // ───────────────────────────────────────────────────────────
    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                    Counseling Session
                </h1>

                <p className="text-sm text-gray-500 mt-1">
                    Book a session with your counselor
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Counselor */}
                <Card className="p-6 rounded-2xl border border-gray-100">
                    <div className="text-center">
                        <div className="h-24 w-24 rounded-full bg-gradient-to-br from-blue-100 to-indigo-200 flex items-center justify-center text-blue-700 mx-auto mb-4">
                            <RiUserSmileLine className="text-5xl" />
                        </div>

                        <h3 className="text-lg font-bold text-gray-900">
                            {counselor?.name ||
                                "Counselor"}
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                            {counselor?.email}
                        </p>

                        {counselor?.specialization && (
                            <div className="mt-3 inline-flex px-3 py-1 rounded-xl bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">
                                {
                                    counselor.specialization
                                }
                            </div>
                        )}
                    </div>
                </Card>

                {/* Booking */}
                <Card className="lg:col-span-2 p-6 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-12 w-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
                            <RiVideoChatLine className="text-2xl" />
                        </div>

                        <div>
                            <h3 className="font-bold text-gray-900">
                                Book Session
                            </h3>

                            <p className="text-sm text-gray-500">
                                Select preferred date & time
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Date */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-2 block">
                                Select Date
                            </label>

                            <div className="relative">
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) =>
                                        setDate(
                                            e.target.value
                                        )
                                    }
                                    className="w-full h-12 rounded-2xl border border-gray-200 px-4 text-sm outline-none focus:border-blue-500"
                                />

                                <RiCalendarLine className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            </div>
                        </div>

                        {/* Time */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-2 block">
                                Select Time
                            </label>

                            <div className="relative">
                                <input
                                    type="time"
                                    value={time}
                                    onChange={(e) =>
                                        setTime(
                                            e.target.value
                                        )
                                    }
                                    className="w-full h-12 rounded-2xl border border-gray-200 px-4 text-sm outline-none focus:border-blue-500"
                                />

                                <RiTimeLine className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <Button
                            onClick={
                                handleBooking
                            }
                            disabled={
                                bookCounselingM.isPending
                            }
                        >
                            {bookCounselingM.isPending
                                ? "Booking..."
                                : "Book Session"}
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default StudentCounselingPage;