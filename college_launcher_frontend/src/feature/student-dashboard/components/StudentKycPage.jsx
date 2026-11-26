"use client";

import React, { useState, useEffect } from "react";

import {
    RiShieldCheckLine,
    RiUploadCloud2Line,
    RiFileTextLine,
    RiCheckboxCircleFill,
    RiTimeLine,
    RiCloseCircleLine,
} from "react-icons/ri";

import {
    useKyc,
    useSubmitKyc,
} from "@/feature/student-dashboard/hooks/useStudentDashboard";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";

import toast from "react-hot-toast";

const StudentKycPage = () => {
    // ───────────────────────────────────────────────────────────
    // API
    // ───────────────────────────────────────────────────────────
    const {
        data: kycData,
        isLoading,
    } = useKyc();

    const submitKycM = useSubmitKyc();

    // ───────────────────────────────────────────────────────────
    // Safe Data
    // ───────────────────────────────────────────────────────────
    const kyc =
        kycData?.kyc ||
        kycData ||
        {};

    // ───────────────────────────────────────────────────────────
    // States
    // ───────────────────────────────────────────────────────────
    const [panNumber, setPanNumber] =
        useState("");

    const [aadhaarNumber, setAadhaarNumber] =
        useState("");

    const [panFile, setPanFile] =
        useState(null);

    const [aadhaarFile, setAadhaarFile] =
        useState(null);

    // Sync state when data is loaded
    useEffect(() => {
        const panDoc = kyc?.documents?.find(d => d.type === 'pan');
        const aadhaarDoc = kyc?.documents?.find(d => d.type === 'aadhaar');
        if (panDoc?.documentNumber) {
            setPanNumber(panDoc.documentNumber);
        }
        if (aadhaarDoc?.documentNumber) {
            setAadhaarNumber(aadhaarDoc.documentNumber);
        }
    }, [kyc?.documents]);

    // ───────────────────────────────────────────────────────────
    // Status
    // ───────────────────────────────────────────────────────────
    const status =
        kyc?.status || "pending";

    const statusConfig = {
        approved: {
            label: "Approved",
            color:
                "bg-emerald-50 text-emerald-700 border-emerald-200",
            icon: RiCheckboxCircleFill,
        },

        rejected: {
            label: "Rejected",
            color:
                "bg-red-50 text-red-700 border-red-200",
            icon: RiCloseCircleLine,
        },

        pending: {
            label: "Pending",
            color:
                "bg-amber-50 text-amber-700 border-amber-200",
            icon: RiTimeLine,
        },
    };

    const currentStatus =
        statusConfig[status] ||
        statusConfig.pending;

    // ───────────────────────────────────────────────────────────
    // Submit
    // ───────────────────────────────────────────────────────────
    const handleSubmit = (e) => {
        e.preventDefault();

        const fd = new FormData();

        fd.append("panNumber", panNumber);
        fd.append(
            "aadhaarNumber",
            aadhaarNumber
        );

        if (panFile) {
            fd.append("panCard", panFile);
        }

        if (aadhaarFile) {
            fd.append(
                "aadhaarCard",
                aadhaarFile
            );
        }

        submitKycM.mutate(fd, {
            onSuccess: () => {
                toast.success(
                    "KYC submitted successfully"
                );
            },

            onError: (err) => {
                toast.error(
                    err?.response?.data?.message ||
                    "Failed to submit KYC"
                );
            },
        });
    };

    // ───────────────────────────────────────────────────────────
    // Loading
    // ───────────────────────────────────────────────────────────
    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />

                <div className="h-96 bg-gray-200 rounded-2xl animate-pulse" />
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
                    KYC Verification
                </h1>

                <p className="text-sm text-gray-500 mt-1">
                    Submit your PAN &
                    Aadhaar details for
                    verification
                </p>
            </div>

            {/* Status */}
            <Card className="p-5 rounded-2xl border border-gray-100">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                            <RiShieldCheckLine className="text-2xl" />
                        </div>

                        <div>
                            <p className="font-bold text-gray-900">
                                Verification Status
                            </p>

                            <p className="text-sm text-gray-500">
                                Current KYC review
                                status
                            </p>
                        </div>
                    </div>

                    <div
                        className={`px-4 py-2 rounded-xl border text-sm font-bold flex items-center gap-2 ${currentStatus.color}`}
                    >
                        <currentStatus.icon className="text-lg" />

                        {currentStatus.label}
                    </div>
                </div>
            </Card>

            {/* Form */}
            <Card className="p-6 rounded-2xl border border-gray-100">
                <form
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >
                    {/* PAN */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            PAN Number
                        </label>

                        <Input
                            value={panNumber}
                            onChange={(e) =>
                                setPanNumber(
                                    e.target.value.toUpperCase()
                                )
                            }
                            placeholder="ABCDE1234F"
                        />
                    </div>

                    {/* Aadhaar */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Aadhaar Number
                        </label>

                        <Input
                            value={aadhaarNumber}
                            onChange={(e) =>
                                setAadhaarNumber(
                                    e.target.value
                                )
                            }
                            placeholder="XXXX XXXX XXXX"
                        />
                    </div>

                    {/* Uploads */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* PAN Upload */}
                        <div className="border border-dashed border-gray-300 rounded-2xl p-5">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                                    <RiFileTextLine className="text-xl" />
                                </div>

                                <div>
                                    <p className="font-semibold text-gray-900">
                                        PAN Card
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        JPG, PNG or PDF
                                    </p>
                                </div>
                            </div>

                            <label className="cursor-pointer flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-700">
                                <RiUploadCloud2Line className="text-lg" />

                                {panFile
                                    ? panFile.name
                                    : "Upload PAN"}

                                <input
                                    type="file"
                                    className="hidden"
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    onChange={(e) =>
                                        setPanFile(
                                            e.target.files?.[0]
                                        )
                                    }
                                />
                            </label>
                        </div>

                        {/* Aadhaar Upload */}
                        <div className="border border-dashed border-gray-300 rounded-2xl p-5">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                                    <RiFileTextLine className="text-xl" />
                                </div>

                                <div>
                                    <p className="font-semibold text-gray-900">
                                        Aadhaar Card
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        JPG, PNG or PDF
                                    </p>
                                </div>
                            </div>

                            <label className="cursor-pointer flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-700">
                                <RiUploadCloud2Line className="text-lg" />

                                {aadhaarFile
                                    ? aadhaarFile.name
                                    : "Upload Aadhaar"}

                                <input
                                    type="file"
                                    className="hidden"
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    onChange={(e) =>
                                        setAadhaarFile(
                                            e.target.files?.[0]
                                        )
                                    }
                                />
                            </label>
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            disabled={
                                submitKycM.isPending
                            }
                        >
                            {submitKycM.isPending
                                ? "Submitting..."
                                : "Submit KYC"}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default StudentKycPage;