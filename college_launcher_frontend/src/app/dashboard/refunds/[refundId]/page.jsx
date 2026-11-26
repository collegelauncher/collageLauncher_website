"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import api from "@/services/axios";
import { RiArrowLeftSLine, RiRefreshLine } from "react-icons/ri";
import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";

const REFUND_STATUSES = ["refunded", "pending", "approved", "paid", "rejected"];

export default function RefundDetailPage() {
  const { refundId } = useParams();
  const router = useRouter();
  const [status, setStatus] = useState("");
  const invalidate = useInvalidateQueries();
  const initializedRef = useRef(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["refund", refundId],
    queryFn: async () => {
      const response = await api.get(`/super-admin/refunds/${refundId}`);
      return response.data.data;
    },
    enabled: !!refundId
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (newStatus) => {
      const response = await api.patch(`/super-admin/refunds/${refundId}/status`, { status: newStatus });
      return response.data.data;
    },
    onSuccess: (_, newStatus) => {
      invalidate(["refund", refundId]);
      invalidate(["refunds"]);
    }
  });

  useEffect(() => {
    if (!initializedRef.current && data?.status) {
      initializedRef.current = true;
      setStatus(data.status);
    }
  }, [data]);

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return <div className="text-center text-red-500 py-12">{error ? "Failed to fetch refund" : "Refund not found."}</div>;
  }

  const refund = data;
  const handleUpdate = () => updateStatusMutation.mutate(status);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
      >
        <RiArrowLeftSLine className="text-lg" />
        Back to Refunds
      </button>

      <Card className="p-6 mb-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Refund Details</h2>
            <p className="text-sm text-gray-500 mt-1">Refund #{refund._id || refund.id}</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Status:</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm capitalize"
            >
              {REFUND_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === "refunded" ? "Refunded (Pending)" : s}
                </option>
              ))}
            </select>
            <Button size="sm" onClick={handleUpdate} loading={updateStatusMutation.isPending}>
              <RiRefreshLine />
              Update
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-500 mb-1">Amount</p>
            <p className="text-2xl font-black text-gray-900">
              ₹{(refund.refundAmount ?? refund.amount ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-500 mb-1">Invoice / Payment ID</p>
            <p className="text-lg font-bold text-gray-900 font-mono">
              {refund.invoiceNumber ?? refund.paymentId ?? (refund._id || "").slice(-8) ?? "-"}
            </p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-500 mb-1">Date</p>
            <p className="text-lg font-bold text-gray-900">
              {refund.createdAt ? new Date(refund.createdAt).toLocaleDateString() : "-"}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
            <div className="h-5 w-5 rounded bg-gray-200 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-gray-500">User</p>
              <p className="text-sm font-semibold text-gray-900">{refund.userId?.name || "N/A"}</p>
              <p className="text-xs text-gray-500">{refund.userId?.email || "-"}</p>
            </div>
          </div>

          {(refund.refundReason || refund.notes) && (
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="h-5 w-5 rounded bg-gray-200 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500">Notes / Reason</p>
                <p className="text-sm text-gray-700">{refund.refundReason ?? refund.notes}</p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
