"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useAgentKyc, useSubmitAgentKyc } from "../hooks/useAgent";
import { KYC_DOC_TYPES } from "../constants/agentDashboard";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import { RiLoader4Line, RiShieldCheckLine, RiAddLine, RiDeleteBin2Line } from "react-icons/ri";
import { formatDate } from "@/utils/helpers";

const KYC_STATUS_COLORS = {
  not_submitted: "bg-gray-50 text-gray-600 border-gray-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

export default function AgentKycPage() {
  const { data, isLoading } = useAgentKyc();
  const submitKyc = useSubmitAgentKyc();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      documents: [{ type: "aadhaar", documentNumber: "", documentUrl: "", backUrl: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "documents" });

  const onSubmit = (values) => {
    submitKyc.mutate(values);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  const kyc = data || {};
  const isApproved = kyc.status === "approved";

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">KYC Verification</h1>
        <p className="text-sm text-gray-500 mt-1">Complete KYC to enable payouts</p>
      </div>

      {/* Status Card */}
      <Card className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
          <RiShieldCheckLine className="text-2xl text-primary-600" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-700">Current KYC Status</p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-lg border text-sm font-semibold uppercase tracking-wider ${
                KYC_STATUS_COLORS[kyc.status] || KYC_STATUS_COLORS.not_submitted
              }`}
            >
              {kyc.status?.replace("_", " ") || "Not Submitted"}
            </span>
            {kyc.submittedAt && (
              <span className="text-xs text-gray-400">
                Submitted {formatDate(kyc.submittedAt)}
              </span>
            )}
          </div>
        </div>
      </Card>

      {/* Existing Documents */}
      {kyc.documents?.length > 0 && (
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Submitted Documents</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {kyc.documents.map((doc, i) => (
              <div key={i} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900 capitalize">
                    {doc.type?.replace("_", " ")}
                  </p>
                  {doc.documentNumber && (
                    <p className="text-xs text-gray-400">{doc.documentNumber}</p>
                  )}
                </div>
                <StatusBadge status={doc.status} size="sm" />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Submit Form — not shown if approved */}
      {!isApproved && (
        <Card>
          <h3 className="font-semibold text-gray-900 mb-6">
            {kyc.status === "rejected" ? "Re-submit KYC Documents" : "Submit KYC Documents"}
          </h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {fields.map((field, index) => (
              <div key={field.id} className="border border-gray-100 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-700">Document {index + 1}</p>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="text-red-400 hover:text-red-600 transition-colors p-1"
                    >
                      <RiDeleteBin2Line />
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 block">Document Type</label>
                  <select
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
                    {...register(`documents.${index}.type`, { required: true })}
                  >
                    {KYC_DOC_TYPES.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Document Number (optional)"
                  placeholder="e.g. 1234-5678-9012"
                  {...register(`documents.${index}.documentNumber`)}
                />
                <Input
                  label="Document URL (Front)"
                  placeholder="https://cdn.example.com/doc_front.jpg"
                  error={errors?.documents?.[index]?.documentUrl?.message}
                  {...register(`documents.${index}.documentUrl`, { required: "Document URL is required" })}
                />
                <Input
                  label="Document URL (Back, optional)"
                  placeholder="https://cdn.example.com/doc_back.jpg"
                  {...register(`documents.${index}.backUrl`)}
                />
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              onClick={() =>
                append({ type: "pan", documentNumber: "", documentUrl: "", backUrl: "" })
              }
            >
              <RiAddLine /> Add Another Document
            </Button>

            <div className="flex justify-end">
              <Button type="submit" loading={submitKyc.isPending}>
                Submit for Review
              </Button>
            </div>
          </form>
        </Card>
      )}

      {isApproved && (
        <Card className="bg-emerald-50 border-emerald-100">
          <p className="text-sm text-emerald-700 font-medium">KYC Approved</p>
          <p className="text-sm text-emerald-600 mt-1">
            Your KYC is verified. You are eligible to request payouts.
          </p>
        </Card>
      )}
    </div>
  );
}
