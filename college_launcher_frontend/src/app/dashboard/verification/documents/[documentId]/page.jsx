"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";

import { RiArrowGoBackLine, RiCheckLine, RiCloseLine } from "react-icons/ri";

import { getDocumentById, updateDocumentStatus } from "@/feature/verification/api/verification.service";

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

const DocumentDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const invalidate = useInvalidateQueries();
  const documentId = params.documentId;

  const { data: document, isLoading } = useQuery({
    queryKey: ["document", documentId],
    queryFn: () => getDocumentById(documentId),
    enabled: !!documentId,
  });

    const verifyMutation = useMutation({
      mutationFn: (id) => updateDocumentStatus(id, { status: "verified" }),
      onSuccess: () => {
        invalidate(["document", documentId]);
      },
    });

    const rejectMutation = useMutation({
      mutationFn: (id) => updateDocumentStatus(id, { status: "rejected", reason: "Rejected" }),
      onSuccess: () => {
        invalidate(["document", documentId]);
      },
    });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Document not found</p>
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
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Document Detail</h1>
        <p className="text-sm text-gray-500 font-medium mt-1">Review document verification</p>
      </div>

      <Card className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-500">Document Name</p>
            <p className="font-semibold text-gray-900">{document.documentName || "-"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Document Type</p>
            <p className="font-semibold text-gray-900 capitalize">
              {document.documentType?.replaceAll("_", " ") || "-"}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">User</p>
            <p className="font-semibold text-gray-900">{document.user?.name || "Unknown"}</p>
            {document.user?.email && (
              <p className="text-xs text-gray-500">{document.user.email}</p>
            )}
          </div>
          <div>
            <p className="text-sm text-gray-500">Upload Date</p>
            <p className="font-semibold text-gray-900">
              {document.uploadedAt ? new Date(document.uploadedAt).toLocaleDateString() : "-"}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Status</p>
            {getStatusBadge(document.status)}
          </div>
        </div>
      </Card>

      {document.status === "pending" && (
        <Card className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Status</h3>
          <div className="flex gap-3">
            <Button
              onClick={() => verifyMutation.mutate(documentId)}
              loading={verifyMutation.isPending}
            >
              <RiCheckLine />
              Verify
            </Button>
            <Button
              variant="danger"
              onClick={() => rejectMutation.mutate(documentId)}
              loading={rejectMutation.isPending}
            >
              <RiCloseLine />
              Reject
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default DocumentDetailPage;
