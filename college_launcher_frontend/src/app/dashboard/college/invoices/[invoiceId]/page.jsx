"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { downloadInvoice } from "@/feature/college-dashboard/api/college-dashboard.service";

export default function InvoiceDetailPage() {
  const { invoiceId } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    try {
      setLoading(true);
      await downloadInvoice(invoiceId);
    } catch {
      // handled by axios interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <button
        onClick={() => router.back()}
        className="mb-4 text-sm text-blue-600 hover:underline"
      >
        ← Back to Invoices
      </button>
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Invoice Detail</h2>
        <p className="text-gray-500 mb-6 text-sm">Invoice ID: {invoiceId}</p>
        <button
          onClick={handleDownload}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Downloading..." : "Download Invoice"}
        </button>
      </div>
    </div>
  );
}
