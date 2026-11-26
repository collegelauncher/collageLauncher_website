"use client";

import React from "react";

import {
    RiMoneyRupeeCircleLine,
    RiCheckboxCircleFill,
    RiCloseCircleLine,
    RiTimeLine,
} from "react-icons/ri";

import {
    usePayments,
    useCreatePaymentOrder,
    useVerifyPayment,
} from "@/feature/student-dashboard/hooks/useStudentDashboard";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";

import toast from "react-hot-toast";

const StudentPaymentsPage = () => {
    // ───────────────────────────────────────────────────────────
    // APIs
    // ───────────────────────────────────────────────────────────
    const {
        data: paymentsData,
        isLoading,
    } = usePayments();

    const createOrderM =
        useCreatePaymentOrder();

    const verifyPaymentM =
        useVerifyPayment();

    // ───────────────────────────────────────────────────────────
    // Safe Payments Array
    // ───────────────────────────────────────────────────────────
    const payments = Array.isArray(
        paymentsData?.payments
    )
        ? paymentsData.payments
        : Array.isArray(paymentsData)
            ? paymentsData
            : [];

    // ───────────────────────────────────────────────────────────
    // Razorpay Handler
    // ───────────────────────────────────────────────────────────
    const handlePayment = async (
        payment
    ) => {
        try {
            const order =
                await createOrderM.mutateAsync({
                    paymentId: payment?._id,
                });

            const orderData =
                order?.order ||
                order?.data ||
                order;

            if (!window.Razorpay) {
                return toast.error(
                    "Razorpay SDK not loaded"
                );
            }

            const options = {
                key:
                    process.env
                        .NEXT_PUBLIC_RAZORPAY_KEY,

                amount:
                    orderData?.amount || 0,

                currency:
                    orderData?.currency ||
                    "INR",

                name: "Student Portal",

                description:
                    "Application Payment",

                order_id:
                    orderData?.id,

                handler: async (
                    response
                ) => {
                    try {
                        await verifyPaymentM.mutateAsync(
                            {
                                razorpay_order_id:
                                    response.razorpay_order_id,

                                razorpay_payment_id:
                                    response.razorpay_payment_id,

                                razorpay_signature:
                                    response.razorpay_signature,
                            }
                        );

                        toast.success(
                            "Payment successful"
                        );
                    } catch (err) {
                        toast.error(
                            err?.response?.data
                                ?.message ||
                            "Payment verification failed"
                        );
                    }
                },

                theme: {
                    color: "#2563eb",
                },
            };

            const razor =
                new window.Razorpay(
                    options
                );

            razor.open();

            razor.on(
                "payment.failed",
                () => {
                    toast.error(
                        "Payment failed"
                    );
                }
            );
        } catch (err) {
            toast.error(
                err?.response?.data
                    ?.message ||
                "Failed to create payment"
            );
        }
    };

    // ───────────────────────────────────────────────────────────
    // Status UI
    // ───────────────────────────────────────────────────────────
    const getStatusUI = (status) => {
        const styles = {
            paid: {
                color:
                    "bg-emerald-50 text-emerald-700 border-emerald-200",
                icon:
                    RiCheckboxCircleFill,
            },

            failed: {
                color:
                    "bg-red-50 text-red-700 border-red-200",
                icon:
                    RiCloseCircleLine,
            },

            pending: {
                color:
                    "bg-amber-50 text-amber-700 border-amber-200",
                icon:
                    RiTimeLine,
            },
        };

        return (
            styles[status] ||
            styles.pending
        );
    };

    // ───────────────────────────────────────────────────────────
    // Loading
    // ───────────────────────────────────────────────────────────
    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="h-8 w-52 bg-gray-200 rounded animate-pulse" />

                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-32 bg-gray-200 rounded-2xl animate-pulse"
                        />
                    ))}
                </div>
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
                    Payments
                </h1>

                <p className="text-sm text-gray-500 mt-1">
                    Manage your payment history
                </p>
            </div>

            {/* Empty State */}
            {payments.length === 0 ? (
                <Card className="p-10 rounded-2xl text-center">
                    <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                        <RiMoneyRupeeCircleLine className="text-3xl text-gray-400" />
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">
                        No payments found
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                        Payment records will appear here
                    </p>
                </Card>
            ) : (
                <div className="space-y-4">
                    {payments.map((payment) => {
                        const statusUI =
                            getStatusUI(
                                payment?.status
                            );

                        return (
                            <Card
                                key={
                                    payment?._id
                                }
                                className="p-5 rounded-2xl border border-gray-100 hover:shadow-md transition-all duration-300"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                                    {/* Left */}
                                    <div className="flex items-start gap-4">
                                        <div className="h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                                            <RiMoneyRupeeCircleLine className="text-2xl" />
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-gray-900">
                                                {payment?.title ||
                                                    "Application Fee"}
                                            </h3>

                                            <p className="text-sm text-gray-500 mt-1">
                                                Amount: ₹
                                                {Number(
                                                    payment?.amount ||
                                                    0
                                                ).toLocaleString()}
                                            </p>

                                            <p className="text-xs text-gray-400 mt-2">
                                                {payment?.createdAt
                                                    ? new Date(
                                                        payment.createdAt
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )
                                                    : "Recently"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Right */}
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <div
                                            className={`px-3 py-1.5 rounded-xl border text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${statusUI.color}`}
                                        >
                                            <statusUI.icon />

                                            {payment?.status ||
                                                "pending"}
                                        </div>

                                        {payment?.status !==
                                            "paid" && (
                                                <Button
                                                    onClick={() =>
                                                        handlePayment(
                                                            payment
                                                        )
                                                    }
                                                    disabled={
                                                        createOrderM.isPending ||
                                                        verifyPaymentM.isPending
                                                    }
                                                >
                                                    Pay Now
                                                </Button>
                                            )}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default StudentPaymentsPage;
