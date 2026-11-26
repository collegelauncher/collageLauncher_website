"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import ActionButtons from "@/shared/components/ui/ActionButtons";

import { RiArrowGoBackLine, RiCheckLine, RiCloseLine } from "react-icons/ri";

import { getKycById, updateKycStatus } from "@/feature/verification/api/verification.service";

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

const KycDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const invalidate = useInvalidateQueries();
  const kycId = params.kycId;

  const [rejectReason, setRejectReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);

  const { data: kyc, isLoading } = useQuery({
    queryKey: ["kyc", kycId],
    queryFn: () => getKycById(kycId),
    enabled: !!kycId,
  });

    const approveMutation = useMutation({
      mutationFn: (id) => updateKycStatus(id, { status: "approved" }),
      onSuccess: () => {
        invalidate(["kyc", kycId]);
      },
    });

    const rejectMutation = useMutation({
      mutationFn: (id) => updateKycStatus(id, { status: "rejected", reason: rejectReason }),
      onSuccess: () => {
        setIsRejecting(false);
        setRejectReason("");
        invalidate(["kyc", kycId]);
      },
    });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!kyc) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">KYC record not found</p>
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
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">KYC Detail</h1>
        <p className="text-sm text-gray-500 font-medium mt-1">Review user KYC verification</p>
      </div>

      <Card className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-500">User Name</p>
              <p className="font-semibold text-gray-900">{kyc.user?.name || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-semibold text-gray-900">{kyc.user?.email || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Submitted Date</p>
              <p className="font-semibold text-gray-900">
                {kyc.submittedAt ? new Date(kyc.submittedAt).toLocaleDateString() : "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Status</p>
              {getStatusBadge(kyc.status)}
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-500 mb-2">Documents</p>
            <div className="flex flex-wrap gap-2">
              {kyc.documents?.length > 0 ? (
                kyc.documents.map((doc, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 capitalize"
                  >
                    {doc.replaceAll("_", " ")}
                  </span>
                ))
              ) : (
                <p className="text-sm text-gray-400">No documents submitted</p>
              )}
            </div>
          </div>
        </div>
      </Card>

      {kyc.status === "pending" && (
        <Card className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Status</h3>

          {!isRejecting ? (
            <div className="flex gap-3">
              <Button
                onClick={() => approveMutation.mutate(kycId)}
                loading={approveMutation.isPending}
              >
                <RiCheckLine />
                Approve
              </Button>
              <Button
                variant="danger"
                onClick={() => setIsRejecting(true)}
              >
                <RiCloseLine />
                Reject
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Enter reject reason..."
                className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                rows="3"
              />
              <div className="flex gap-3">
                <Button
                  variant="danger"
                  onClick={() => rejectMutation.mutate(kycId)}
                  loading={rejectMutation.isPending}
                >
                  Confirm Reject
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsRejecting(false);
                    setRejectReason("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default KycDetailPage;
