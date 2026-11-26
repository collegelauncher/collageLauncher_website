"use client";

import React, { useState } from "react";

import {
    RiCustomerService2Line,
    RiAddLine,
    RiCalendarLine,
    RiMessage2Line,
    RiCheckboxCircleFill,
    RiTimeLine,
} from "react-icons/ri";

import {
    useTickets,
    useCreateTicket,
    useTicketById,
    useReplyToTicket,
} from "@/feature/student-dashboard/hooks/useStudentDashboard";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";

import toast from "react-hot-toast";

function TicketChatModal({ ticketId, onClose }) {
    const { data: ticketData, isLoading } = useTicketById(ticketId);
    const replyMutation = useReplyToTicket(ticketId);
    const [replyMsg, setReplyMsg] = useState("");

    const ticket = ticketData?.data || ticketData;

    const handleSend = () => {
        if (!replyMsg.trim()) return;
        replyMutation.mutate(
            { message: replyMsg },
            {
                onSuccess: () => {
                    setReplyMsg("");
                },
            }
        );
    };

    if (isLoading) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
                <Card className="w-full max-w-2xl p-6 border-none shadow-2xl flex items-center justify-center min-h-64">
                    <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                </Card>
            </div>
        );
    }

    if (!ticket) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
            <Card className="w-full max-w-2xl p-0 overflow-hidden border border-gray-100 shadow-2xl flex flex-col max-h-[85vh]">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 p-5 bg-gray-50/50">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
                                {ticket.category}
                            </span>
                            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 border border-gray-200">
                                {ticket.status}
                            </span>
                        </div>
                        <h3 className="font-bold text-gray-900 text-lg mt-1.5">
                            {ticket.subject}
                        </h3>
                    </div>

                    <button
                        onClick={onClose}
                        className="h-9 w-9 rounded-xl hover:bg-gray-200/50 flex items-center justify-center text-gray-500 font-bold transition-all"
                    >
                        ✕
                    </button>
                </div>

                {/* Description & Chat Area */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-[300px]">
                    {/* Ticket Original Description */}
                    <div className="bg-blue-50/40 border border-blue-100/50 rounded-2xl p-4 mb-2">
                        <p className="text-xs font-semibold text-blue-600 mb-1">Original Description</p>
                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                            {ticket.description}
                        </p>
                    </div>

                    {/* Replies */}
                    <div className="space-y-3.5">
                        {!ticket.replies?.length ? (
                            <p className="text-sm text-gray-400 text-center py-6 font-medium">
                                No replies from support team yet.
                            </p>
                        ) : (
                            ticket.replies.map((reply, i) => {
                                const replierId = typeof reply.repliedBy === 'object' ? reply.repliedBy?._id : reply.repliedBy;
                                const creatorId = typeof ticket.createdBy === 'object' ? ticket.createdBy?._id : ticket.createdBy;
                                const isMe = (replierId || "").toString() === (creatorId || "").toString();
                                const senderName = typeof reply.repliedBy === 'object' && reply.repliedBy?.name
                                    ? reply.repliedBy.name
                                    : (isMe ? "You" : "Support Team");
                                return (
                                    <div
                                        key={reply._id || i}
                                        className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                                    >
                                        <div
                                            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                                                isMe
                                                    ? "bg-blue-600 text-white rounded-tr-none"
                                                    : "bg-gray-100 text-gray-800 rounded-tl-none"
                                            }`}
                                        >
                                            <p className="whitespace-pre-wrap leading-relaxed">
                                                {reply.message}
                                            </p>
                                        </div>
                                        <span className="text-[10px] text-gray-400 mt-1 px-1">
                                            {isMe ? "You" : senderName} · {reply.createdAt ? new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Reply Form */}
                <div className="border-t border-gray-100 p-4 bg-white">
                    <div className="flex gap-2.5 items-end">
                        <textarea
                            rows={1}
                            placeholder="Type your reply here..."
                            value={replyMsg}
                            onChange={(e) => setReplyMsg(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 resize-none max-h-[120px]"
                        />
                        <Button
                            onClick={handleSend}
                            loading={replyMutation.isPending}
                            disabled={!replyMsg.trim()}
                            className="h-10 px-4 shrink-0 flex items-center justify-center"
                        >
                            Send
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
}

const StudentTicketsPage = () => {
    // ───────────────────────────────────────────────────────────
    // APIs
    // ───────────────────────────────────────────────────────────
    const {
        data: ticketsData,
        isLoading,
    } = useTickets();

    const createTicketM =
        useCreateTicket();

    // ───────────────────────────────────────────────────────────
    // Safe Tickets Array
    // ───────────────────────────────────────────────────────────
    const tickets = Array.isArray(
        ticketsData?.tickets
    )
        ? ticketsData.tickets
        : Array.isArray(ticketsData)
            ? ticketsData
            : [];

    // ───────────────────────────────────────────────────────────
    // State for Selected Ticket
    // ───────────────────────────────────────────────────────────
    const [selectedTicketId, setSelectedTicketId] = useState(null);

    // ───────────────────────────────────────────────────────────
    // Form
    // ───────────────────────────────────────────────────────────
    const [form, setForm] = useState({
        subject: "",
        message: "",
        category: "general",
    });

    // ───────────────────────────────────────────────────────────
    // Submit
    // ───────────────────────────────────────────────────────────
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!form.subject.trim()) {
            return toast.error(
                "Subject is required"
            );
        }

        if (!form.message.trim()) {
            return toast.error(
                "Message is required"
            );
        }

        // Backend expects subject, description, category, priority
        const payload = {
            subject: form.subject,
            description: form.message,
            category: form.category,
            priority: "medium"
        };

        createTicketM.mutate(payload, {
            onSuccess: () => {
                toast.success(
                    "Ticket created successfully"
                );

                setForm({
                    subject: "",
                    message: "",
                    category: "general",
                });
            },

            onError: (err) => {
                toast.error(
                    err?.response?.data?.message ||
                    "Failed to create ticket"
                );
            },
        });
    };

    // ───────────────────────────────────────────────────────────
    // Status UI
    // ───────────────────────────────────────────────────────────
    const getStatusUI = (status) => {
        const styles = {
            open:
                "bg-blue-50 text-blue-700 border-blue-200",

            pending:
                "bg-amber-50 text-amber-700 border-amber-200",

            resolved:
                "bg-emerald-50 text-emerald-700 border-emerald-200",

            closed:
                "bg-gray-100 text-gray-700 border-gray-200",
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

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="h-96 bg-gray-200 rounded-2xl animate-pulse" />

                    <div className="lg:col-span-2 h-96 bg-gray-200 rounded-2xl animate-pulse" />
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
                    Support Tickets
                </h1>

                <p className="text-sm text-gray-500 mt-1">
                    Create and manage your
                    support requests
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Create Ticket */}
                <Card className="p-6 rounded-2xl border border-gray-100 h-fit">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                            <RiAddLine className="text-2xl" />
                        </div>

                        <div>
                            <h3 className="font-bold text-gray-900">
                                Create Ticket
                            </h3>

                            <p className="text-sm text-gray-500">
                                Need help? Contact support
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4"
                    >
                        {/* Subject */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-1 block">
                                Subject
                            </label>

                            <Input
                                value={form.subject}
                                onChange={(e) =>
                                    setForm((p) => ({
                                        ...p,
                                        subject:
                                            e.target.value,
                                    }))
                                }
                                placeholder="Enter subject"
                            />
                        </div>

                        {/* Category */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-1 block">
                                Category
                            </label>

                            <select
                                value={form.category}
                                onChange={(e) =>
                                    setForm((p) => ({
                                        ...p,
                                        category:
                                            e.target.value,
                                    }))
                                }
                                className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-blue-500"
                            >
                                <option value="general">
                                    General
                                </option>

                                <option value="application">
                                    Application
                                </option>

                                <option value="payment">
                                    Payment
                                </option>

                                <option value="technical">
                                    Technical
                                </option>
                            </select>
                        </div>

                        {/* Message */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-1 block">
                                Message
                            </label>

                            <textarea
                                rows={5}
                                value={form.message}
                                onChange={(e) =>
                                    setForm((p) => ({
                                        ...p,
                                        message:
                                            e.target.value,
                                    }))
                                }
                                placeholder="Describe your issue..."
                                className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none resize-none focus:border-blue-500"
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={
                                createTicketM.isPending
                            }
                        >
                            {createTicketM.isPending
                                ? "Creating..."
                                : "Create Ticket"}
                        </Button>
                    </form>
                </Card>

                {/* Ticket List */}
                <div className="lg:col-span-2 space-y-4">
                    {tickets.length === 0 ? (
                        <Card className="p-10 rounded-2xl text-center">
                            <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                                <RiCustomerService2Line className="text-3xl text-gray-400" />
                            </div>

                            <h3 className="text-lg font-bold text-gray-900">
                                No tickets found
                            </h3>

                            <p className="text-sm text-gray-500 mt-2">
                                Your support tickets
                                will appear here.
                            </p>
                        </Card>
                    ) : (
                        tickets.map((ticket) => (
                            <Card
                                key={ticket?._id}
                                className="p-0 rounded-2xl border border-gray-100 hover:shadow-md cursor-pointer transition-all duration-300 overflow-hidden"
                            >
                                <div
                                    className="p-5 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5 w-full h-full"
                                    onClick={() => {
                                        const id = ticket?._id || ticket?.id || ticket?.ticketId;
                                        console.log('Selected ticket ID:', id);
                                        setSelectedTicketId(id);
                                    }}
                                >
                                    {/* Left */}
                                    <div className="flex items-start gap-4">
                                        <div className="h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                                            <RiCustomerService2Line className="text-2xl" />
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-gray-900">
                                                {ticket?.subject ||
                                                    "Support Ticket"}
                                            </h3>

                                            <p className="text-sm text-gray-500 mt-1 leading-relaxed line-clamp-2">
                                                {ticket?.description ||
                                                    ticket?.message ||
                                                    "No message available"}
                                            </p>

                                            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-gray-400">
                                                <span className="flex items-center gap-1">
                                                    <RiCalendarLine />

                                                    {ticket?.createdAt
                                                        ? new Date(
                                                            ticket.createdAt
                                                        ).toLocaleDateString(
                                                            "en-IN"
                                                        )
                                                        : "Recently"}
                                                </span>

                                                <span className="flex items-center gap-1">
                                                    <RiMessage2Line />

                                                    {ticket?.category ||
                                                        "General"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right */}
                                    <div
                                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${getStatusUI(
                                            ticket?.status
                                        )}`}
                                    >
                                        {ticket?.status ===
                                            "resolved" ? (
                                            <RiCheckboxCircleFill />
                                        ) : (
                                            <RiTimeLine />
                                        )}

                                        {ticket?.status ||
                                            "pending"}
                                    </div>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            </div>

            {selectedTicketId && (
                <TicketChatModal
                    ticketId={selectedTicketId}
                    onClose={() => setSelectedTicketId(null)}
                />
            )}
        </div>
    );
};

export default StudentTicketsPage;
