"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";

import { RiArrowGoBackLine, RiShieldCheckLine, RiShieldCrossLine } from "react-icons/ri";

import { getFraudReportById, takeFraudAction } from "@/feature/verification/api/verification.service";

const statusColors = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  verified: "bg-blue-100 text-blue-700",
  open: "bg-blue-100 text-blue-700",
  under_investigation: "bg-amber-100 text-amber-700",
  resolved: "bg-green-100 text-green-700",
};

const getStatusBadge = (status) => (
  <span
    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[status] || "bg-gray-100 text-gray-700"}`}
  >
    {status?.replaceAll("_", " ")}
  </span>
);

const riskColors = {
  high: "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-green-100 text-green-700",
};

const getRiskBadge = (risk) => (
  <span
    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${riskColors[risk] || "bg-gray-100 text-gray-700"}`}
  >
    {risk}
  </span>
);

const FraudDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const invalidate = useInvalidateQueries();
  const fraudId = params.fraudId;

  const { data: fraud, isLoading } = useQuery({
    queryKey: ["fraud", fraudId],
    queryFn: () => getFraudReportById(fraudId),
    enabled: !!fraudId,
  });

    const blockUserMutation = useMutation({
      mutationFn: (id) => takeFraudAction(id, { action: "block_user" }),
      onSuccess: () => {
        invalidate(["fraud", fraudId]);
      },
    });

    const markSafeMutation = useMutation({
      mutationFn: (id) => takeFraudAction(id, { action: "mark_safe" }),
      onSuccess: () => {
        invalidate(["fraud", fraudId]);
      },
    });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!fraud) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Fraud report not found</p>
        <button
          onClick={() => router.back()}
          className="text-sm text-blue-600 hover:underline mt-2"
        >
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => router.back()}
        className="text-sm text-blue-600 hover:underline flex items-center gap-1"
      >
        <RiArrowGoBackLine />
        Back
      </button>

      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Fraud Report Detail</h1>
        <p className="text-sm text-gray-500 font-medium mt-1">Review fraud activity report</p>
      </div>

      <Card className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-500">User</p>
            <p className="font-semibold text-gray-900">{fraud.user?.name || "Unknown"}</p>
            {fraud.user?.email && (
              <p className="text-xs text-gray-500">{fraud.user.email}</p>
            )}
          </div>
          <div>
            <p className="text-sm text-gray-500">Activity Type</p>
            <p className="font-semibold text-gray-900">{fraud.activityType || "-"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Risk Level</p>
            {getRiskBadge(fraud.riskLevel)}
          </div>
          <div>
            <p className="text-sm text-gray-500">Status</p>
            {getStatusBadge(fraud.status)}
          </div>
          <div>
            <p className="text-sm text-gray-500">Created Date</p>
            <p className="font-semibold text-gray-900">
              {fraud.createdAt ? new Date(fraud.createdAt).toLocaleDateString() : "-"}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Report ID</p>
            <p className="font-semibold text-gray-900">{fraud._id || fraud.id || fraud.fraudId || "-"}</p>
          </div>
        </div>

        {fraud.description && (
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-sm text-gray-500 mb-2">Description</p>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {fraud.description}
            </p>
          </div>
        )}
      </Card>

      {fraud.status === "open" && (
        <Card className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
          <div className="flex gap-3">
            <Button
              variant="danger"
              onClick={() => blockUserMutation.mutate(fraudId)}
              loading={blockUserMutation.isPending}
            >
              <RiShieldCrossLine />
              Block User
            </Button>
            <Button
              onClick={() => markSafeMutation.mutate(fraudId)}
              loading={markSafeMutation.isPending}
            >
              <RiShieldCheckLine />
              Mark Safe
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default FraudDetailPage;
