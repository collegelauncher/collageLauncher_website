"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getApplicationById } from "@/feature/college-dashboard/api/college-dashboard.service";

export default function ApplicationDetailPage() {
  const { applicationId } = useParams();
  const router = useRouter();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getApplicationById(applicationId);
        setApplication(data);
      } catch {
        // handled by axios interceptor
      } finally {
        setLoading(false);
      }
    };
    if (applicationId) fetch();
  }, [applicationId]);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <button
        onClick={() => router.back()}
        className="mb-4 text-sm text-blue-600 hover:underline"
      >
        ← Back to Applications
      </button>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Application Detail</h2>
        {application ? (
          <pre className="text-xs text-gray-600 bg-gray-50 p-4 rounded overflow-auto">
            {JSON.stringify(application, null, 2)}
          </pre>
        ) : (
          <p className="text-gray-500 text-sm">Application not found.</p>
        )}
      </div>
    </div>
  );
}
