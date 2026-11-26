"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import DataTable from "@/shared/components/ui/DataTable";
import ActionButtons from "@/shared/components/ui/ActionButtons";

import {
  RiVerifiedBadgeLine,
  RiFileTextLine,
  RiAlarmWarningLine,
  RiDownloadLine,
  RiPlayLine,
  RiCheckLine,
  RiCloseLine,
  RiShieldLine,
  RiErrorWarningLine
} from "react-icons/ri";

import {
  getKyc,
  updateKycStatus,
  exportKyc,
  getDocuments,
  updateDocumentStatus,
  exportDocuments,
  getFraudReports,
  takeFraudAction,
  exportFraudReports,
  runFraudDetection
} from "@/feature/verification/api/verification.service";

const VerificationPage = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("kyc");
  const invalidate = useInvalidateQueries();

  // -------------------- Queries --------------------

  const { data: kycData, isLoading: kycLoading } = useQuery({
    queryKey: ["verification-kyc"],
    queryFn: () => getKyc({ page: 1, limit: 20 })
  });

  const { data: documentsData, isLoading: documentsLoading } = useQuery({
    queryKey: ["verification-documents"],
    queryFn: () => getDocuments({ page: 1, limit: 20 })
  });

  const { data: fraudData, isLoading: fraudLoading } = useQuery({
    queryKey: ["verification-fraud"],
    queryFn: () => getFraudReports({ page: 1, limit: 20 })
  });

  // -------------------- Mutations --------------------

  const updateKycMutation = useMutation({
    mutationFn: ({ id, data }) => updateKycStatus(id, data),
      onSuccess: () => {
        invalidate(["verification-kyc"]);
      }
  });

  const updateDocumentMutation = useMutation({
    mutationFn: ({ id, data }) => updateDocumentStatus(id, data),
      onSuccess: () => {
        invalidate(["verification-documents"]);
      }
  });

    const takeActionMutation = useMutation({
      mutationFn: ({ id, data }) => takeFraudAction(id, data),
      onSuccess: () => {
        invalidate(["verification-fraud"]);
      }
    });

    const runDetectionMutation = useMutation({
      mutationFn: runFraudDetection,
      onSuccess: () => {
        invalidate(["verification-fraud"]);
      }
    });

  const exportMutation = useMutation({
    mutationFn: async ({ exportFn, filename }) => {
      const blob = await exportFn({});
      const url = window.URL.createObjectURL(new Blob([blob]));

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${filename}_${new Date().getTime()}.csv`
      );

      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  });

  // -------------------- Helpers --------------------

  const tabs = [
    {
      id: "kyc",
      label: "KYC",
      icon: RiVerifiedBadgeLine
    },
    {
      id: "documents",
      label: "Documents",
      icon: RiFileTextLine
    },
    {
      id: "fraud",
      label: "Fraud Reports",
      icon: RiAlarmWarningLine
    }
  ];

  const statusColors = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    verified: "bg-blue-100 text-blue-700",
    open: "bg-blue-100 text-blue-700",
    under_investigation: "bg-amber-100 text-amber-700",
    resolved: "bg-green-100 text-green-700"
  };

  const getStatusBadge = (status) => (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[status] || "bg-gray-100 text-gray-700"
        }`}
    >
      {status?.replaceAll("_", " ")}
    </span>
  );

  const getKycId = (item) => item._id || item.id || item.kycId;

  const getDocId = (item) => item._id || item.id || item.documentId;

  const getFraudId = (item) => item._id || item.id || item.fraudId;

  // -------------------- Columns --------------------

  const kycColumns = [
    {
      key: "user",
      label: "User",
      render: (row) => (
        <div>
          <p className="font-semibold text-gray-900">
            {row.user?.name || "Unknown"}
          </p>
          <p className="text-xs text-gray-500">
            {row.user?.email || "-"}
          </p>
        </div>
      )
    },
    {
      key: "documents",
      label: "Documents",
      render: (row) => {
        if (!row.documents || row.documents.length === 0) return "-";
        return (
          <div className="flex flex-wrap gap-1">
            {row.documents.map((doc, idx) => (
              <a
                key={idx}
                href={doc.documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100 px-2 py-0.5 rounded-lg transition-colors cursor-pointer"
              >
                <RiFileTextLine className="text-xs shrink-0" />
                <span className="capitalize">{doc.type}</span>
              </a>
            ))}
          </div>
        );
      }
    },
    {
      key: "status",
      label: "Status",
      render: (row) => getStatusBadge(row.status)
    },
    {
      key: "submittedAt",
      label: "Submitted",
      render: (row) => (
        <span className="text-sm text-gray-600">
          {row.submittedAt
            ? new Date(row.submittedAt).toLocaleDateString()
            : "-"}
        </span>
      )
    },
    {
      key: "actions",
      label: "Actions",
      width: "100px",
      render: (row) => {
        const id = getKycId(row);

        return (
          <ActionButtons
            actions={[
              {
                label: "View Details",
                icon: <RiFileTextLine />,
                onClick: () => router.push(`/dashboard/verification/kyc/${id}`)
              },
              ...(row.status === "pending"
                ? [
                  {
                    label: "Approve",
                    icon: <RiCheckLine />,
                    onClick: () =>
                      updateKycMutation.mutate({
                        id,
                        data: { status: "approved" }
                      })
                  },
                  {
                    label: "Reject",
                    icon: <RiCloseLine />,
                    variant: "danger",
                    onClick: () =>
                      updateKycMutation.mutate({
                        id,
                        data: {
                          status: "rejected",
                          reason: "Rejected"
                        }
                      })
                  }
                ]
                : [])
            ]}
          />
        );
      }
    }
  ];

  const documentColumns = [
    {
      key: "documentName",
      label: "Document",
      render: (row) => (
        <div>
          {row.documentUrl ? (
            <a
              href={row.documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-indigo-600 hover:text-indigo-850 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RiFileTextLine className="text-base shrink-0" />
              {row.documentName || row.documentType || "View Document"}
            </a>
          ) : (
            <p className="font-semibold text-gray-900">
              {row.documentName || row.documentType || "-"}
            </p>
          )}
          <p className="text-xs text-gray-500">
            {row.documentType}
          </p>
        </div>
      )
    },
    {
      key: "user",
      label: "User",
      render: (row) => (
        <div className="text-sm font-medium text-gray-700">
          {row.user?.name || "Unknown"}
        </div>
      )
    },
    {
      key: "status",
      label: "Status",
      render: (row) => getStatusBadge(row.status)
    },
    {
      key: "uploadedAt",
      label: "Uploaded",
      render: (row) => (
        <span className="text-sm text-gray-600">
          {row.uploadedAt
            ? new Date(row.uploadedAt).toLocaleDateString()
            : "-"}
        </span>
      )
    },
    {
      key: "actions",
      label: "Actions",
      width: "100px",
      render: (row) => {
        const id = getDocId(row);

        return (
          <ActionButtons
            actions={[
              {
                label: "View Details",
                icon: <RiFileTextLine />,
                onClick: () => router.push(`/dashboard/verification/documents/${id}`)
              },
              ...(row.status === "pending"
                ? [
                  {
                    label: "Verify",
                    icon: <RiCheckLine />,
                    onClick: () =>
                      updateDocumentMutation.mutate({
                        id,
                        data: { status: "verified" }
                      })
                  },
                  {
                    label: "Reject",
                    icon: <RiCloseLine />,
                    variant: "danger",
                    onClick: () =>
                      updateDocumentMutation.mutate({
                        id,
                        data: {
                          status: "rejected",
                          reason: "Rejected"
                        }
                      })
                  }
                ]
                : [])
            ]}
          />
        );
      }
    }
  ];

  const fraudColumns = [
    {
      key: "user",
      label: "User",
      render: (row) => (
        <div>
          <p className="font-semibold text-gray-900">
            {row.user?.name || "Unknown"}
          </p>
          <p className="text-xs text-gray-500">
            {row.user?.email || "-"}
          </p>
        </div>
      )
    },
    {
      key: "activityType",
      label: "Activity",
      render: (row) => (
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <RiShieldLine className="text-lg text-amber-500" />
          {row.activityType}
        </div>
      )
    },
    {
      key: "riskLevel",
      label: "Risk",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${row.riskLevel === "high"
            ? "bg-red-100 text-red-700"
            : row.riskLevel === "medium"
              ? "bg-amber-100 text-amber-700"
              : "bg-green-100 text-green-700"
            }`}
        >
          {row.riskLevel}
        </span>
      )
    },
    {
      key: "status",
      label: "Status",
      render: (row) => getStatusBadge(row.status)
    },
    {
      key: "createdAt",
      label: "Created",
      render: (row) => (
        <span className="text-sm text-gray-600">
          {row.createdAt
            ? new Date(row.createdAt).toLocaleDateString()
            : "-"}
        </span>
      )
    },
    {
      key: "actions",
      label: "Actions",
      width: "100px",
      render: (row) => {
        const id = getFraudId(row);

        return (
          <ActionButtons
            actions={[
              {
                label: "View Details",
                icon: <RiFileTextLine />,
                onClick: () => router.push(`/dashboard/verification/fraud/${id}`)
              },
              ...(row.status === "open"
                ? [
                  {
                    label: "Block User",
                    icon: <RiErrorWarningLine />,
                    variant: "danger",
                    onClick: () =>
                      takeActionMutation.mutate({
                        id,
                        data: { action: "block_user" }
                      })
                  },
                  {
                    label: "Mark Safe",
                    icon: <RiCheckLine />,
                    onClick: () =>
                      takeActionMutation.mutate({
                        id,
                        data: { action: "mark_safe" }
                      })
                  }
                ]
                : [])
            ]}
          />
        );
      }
    }
  ];

  // -------------------- Render --------------------

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Verification Center
          </h1>

          <p className="text-sm text-gray-500 font-medium mt-1">
            Verify documents and monitor fraud activities.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => {
              const exportFn =
                activeTab === "kyc"
                  ? exportKyc
                  : activeTab === "documents"
                    ? exportDocuments
                    : exportFraudReports;

              exportMutation.mutate({
                exportFn,
                filename: activeTab
              });
            }}
            loading={exportMutation.isPending}
          >
            <RiDownloadLine />
            Export
          </Button>

          {activeTab === "fraud" && (
            <Button
              onClick={() => runDetectionMutation.mutate()}
              loading={runDetectionMutation.isPending}
            >
              <RiPlayLine />
              Run Detection
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}

      <div className="border-b border-gray-200">
        <nav className="flex items-center gap-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-4 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${activeTab === tab.id
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
            >
              <tab.icon className="text-lg" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Stats */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <Card className="p-5">
          <p className="text-3xl font-black text-amber-600">
            {kycLoading
              ? "..."
              : (kycData?.summary?.pendingKyc ?? kycData?.data?.filter((k) => k.status === "pending").length ?? 0)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            KYC Pending
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-3xl font-black text-blue-600">
            {documentsLoading
              ? "..."
              : (documentsData?.summary?.pendingDocs ?? documentsData?.data?.filter((d) => d.status === "pending").length ?? 0)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Docs Pending
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-3xl font-black text-green-600">
            {kycLoading
              ? "..."
              : (kycData?.summary?.approvedKyc ?? kycData?.data?.filter((k) => k.status === "approved").length ?? 0)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Approved
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-3xl font-black text-primary-600">
            {documentsLoading
              ? "..."
              : (documentsData?.summary?.verifiedDocs ?? documentsData?.data?.filter((d) => d.status === "verified").length ?? 0)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Verified
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-3xl font-black text-red-600">
            {fraudLoading
              ? "..."
              : (fraudData?.pagination?.total ?? fraudData?.data?.filter((f) => f.status === "open").length ?? 0)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Fraud Alerts
          </p>
        </Card>
      </div>

      {/* Tables */}

      {activeTab === "kyc" && (
        <DataTable
          tableId="kyc-table"
          data={kycData?.data || []}
          columns={kycColumns}
          isLoading={kycLoading}
          emptyMessage="No KYC requests found"
        />
      )}

      {activeTab === "documents" && (
        <DataTable
          tableId="documents-table"
          data={documentsData?.data || []}
          columns={documentColumns}
          isLoading={documentsLoading}
          emptyMessage="No documents found"
        />
      )}

      {activeTab === "fraud" && (
        <DataTable
          tableId="fraud-table"
          data={fraudData?.data || []}
          columns={fraudColumns}
          isLoading={fraudLoading}
          emptyMessage="No fraud reports found"
        />
      )}
    </div>
  );
};

export default VerificationPage;
