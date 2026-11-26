"use client";

import React from "react";

import {
    RiNotification3Line,
    RiCheckboxCircleFill,
    RiMailOpenLine,
    RiTimeLine,
} from "react-icons/ri";

import {
    useNotifications,
    useMarkNotificationAsRead,
    useMarkAllNotificationsAsRead,
} from "@/feature/student-dashboard/hooks/useStudentDashboard";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";

import toast from "react-hot-toast";

const StudentNotificationsPage = () => {
    const [selectedNotification, setSelectedNotification] = React.useState(null);

    // ───────────────────────────────────────────────────────────
    // APIs
    // ───────────────────────────────────────────────────────────
    const {
        data: notificationsData,
        isLoading,
    } = useNotifications();

    const markReadM =
        useMarkNotificationAsRead();

    const markAllM =
        useMarkAllNotificationsAsRead();

    // ───────────────────────────────────────────────────────────
    // Safe Notifications Array
    // ───────────────────────────────────────────────────────────
    const notificationsRaw =
        notificationsData?.notifications ||
        notificationsData ||
        [];

    const notifications = Array.isArray(
        notificationsRaw
    )
        ? notificationsRaw
        : [];

    // ───────────────────────────────────────────────────────────
    // Unread Count
    // ───────────────────────────────────────────────────────────
    const unreadCount =
        notifications.filter(
            (n) => !n?.isRead
        ).length;

    // ───────────────────────────────────────────────────────────
    // Mark Single
    // ───────────────────────────────────────────────────────────
    const handleMarkRead = (id) => {
        markReadM.mutate(id, {
            onSuccess: () => {
                toast.success(
                    "Notification marked as read"
                );
            },

            onError: () => {
                toast.error(
                    "Failed to update"
                );
            },
        });
    };

    // ───────────────────────────────────────────────────────────
    // Mark All
    // ───────────────────────────────────────────────────────────
    const handleMarkAll = () => {
        markAllM.mutate(undefined, {
            onSuccess: () => {
                toast.success(
                    "All notifications marked as read"
                );
            },

            onError: () => {
                toast.error(
                    "Failed to update"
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
                <div className="h-8 w-56 bg-gray-200 rounded animate-pulse" />

                <div className="space-y-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className="h-28 bg-gray-200 rounded-2xl animate-pulse"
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
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                        Notifications
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Stay updated with your latest activities
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 text-sm font-bold border border-blue-100">
                        {unreadCount} Unread
                    </div>

                    {notifications.length > 0 && (
                        <Button
                            onClick={handleMarkAll}
                            disabled={markAllM.isPending}
                        >
                            Mark All Read
                        </Button>
                    )}
                </div>
            </div>

            {/* Empty */}
            {notifications.length === 0 ? (
                <Card className="p-10 rounded-2xl text-center">
                    <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                        <RiNotification3Line className="text-3xl text-gray-400" />
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">
                        No notifications
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                        You don&apos;t have any notifications yet.
                    </p>
                </Card>
            ) : (
                <div className="space-y-4">
                    {notifications.map(
                        (notification) => (
                            <Card
                                key={
                                    notification?._id
                                }
                                className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer hover:shadow-md ${notification?.isRead
                                    ? "border-gray-100"
                                    : "border-blue-100 bg-blue-50/30"
                                    }`}
                                onClick={() => {
                                    setSelectedNotification(notification);
                                    if (!notification?.isRead) {
                                        handleMarkRead(notification?._id);
                                    }
                                }}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    {/* Left */}
                                    <div className="flex items-start gap-4">
                                        <div
                                            className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${notification?.isRead
                                                ? "bg-gray-100 text-gray-500"
                                                : "bg-blue-100 text-blue-700"
                                                }`}
                                        >
                                            {notification?.isRead ? (
                                                <RiMailOpenLine className="text-xl" />
                                            ) : (
                                                <RiNotification3Line className="text-xl" />
                                            )}
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-gray-900 text-sm">
                                                {notification?.title ||
                                                    "Notification"}
                                            </h3>

                                            <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                                                {notification?.message ||
                                                    "No message available"}
                                            </p>

                                            <div className="flex items-center gap-1 text-xs text-gray-400 mt-3">
                                                <RiTimeLine />

                                                {notification?.createdAt
                                                    ? new Date(
                                                        notification.createdAt
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )
                                                    : "Recently"}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right */}
                                    {!notification?.isRead && (
                                        <button
                                            onClick={() =>
                                                handleMarkRead(
                                                    notification?._id
                                                )
                                            }
                                            className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
                                        >
                                            <RiCheckboxCircleFill className="text-lg" />

                                            Mark Read
                                        </button>
                                    )}
                                </div>
                            </Card>
                        )
                    )}
                </div>
            )}

            {/* Notification Details Modal */}
            {selectedNotification && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
                    <Card className="w-full max-w-lg p-0 overflow-hidden border-none shadow-2xl bg-white rounded-3xl">
                        {/* Header */}
                        <div className="flex items-center justify-between px-7 py-6 border-b border-gray-100 bg-gray-50/50">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    Notification Details
                                </h2>
                                <p className="text-xs text-gray-400 mt-0.5 capitalize">
                                    Type: {selectedNotification?.type || "system"}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedNotification(null)}
                                className="h-10 w-10 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-all font-bold"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-7 space-y-4">
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Title</p>
                                <h3 className="text-base font-bold text-gray-900 mt-1">
                                    {selectedNotification?.title || "Notification"}
                                </h3>
                            </div>

                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Message</p>
                                <div className="text-sm text-gray-600 mt-1 bg-gray-50 p-4 rounded-2xl border border-gray-100 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                                    {selectedNotification?.message || "No message available"}
                                </div>
                            </div>

                            <div className="flex justify-between items-center text-xs text-gray-400 pt-2 border-t border-gray-100">
                                <p>Sent: {selectedNotification?.createdAt ? new Date(selectedNotification.createdAt).toLocaleString("en-IN") : "Recently"}</p>
                                <span className={`px-2 py-0.5 rounded-md font-semibold ${selectedNotification?.isRead ? "bg-gray-100 text-gray-600" : "bg-blue-100 text-blue-700"}`}>
                                    {selectedNotification?.isRead ? "Read" : "Unread"}
                                </span>
                            </div>

                            {/* Close Button */}
                            <div className="pt-2">
                                <Button
                                    className="w-full"
                                    onClick={() => setSelectedNotification(null)}
                                >
                                    Close
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default StudentNotificationsPage;
