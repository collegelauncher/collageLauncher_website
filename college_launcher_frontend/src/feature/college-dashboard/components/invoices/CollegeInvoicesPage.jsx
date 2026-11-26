"use client";

import { useInvoices } from "../../hooks/useCollegeInvoices";
import { useDownloadInvoice } from "../../hooks/useCollegeInvoices";
import InvoicesTable from "./InvoicesTable";
import InvoiceFilters from "./InvoiceFilters";
import { SearchInput } from "../shared/SearchInput";
import { useState } from "react";

const CollegeInvoicesPage = () => {
  const { data: invoices = [], isLoading, isError } = useInvoices();
  const { mutate: downloadInvoice, isPending: isDownloading } = useDownloadInvoice();

  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);

  const handleDownload = (id) => {
    setSelectedInvoiceId(id);
    downloadInvoice(id, {
      onSuccess: (data) => {
        // Assuming the API returns a URL or blob data that can be used to download
        // For example, if the API returns a URL:
        if (data && data.url) {
          window.open(data.url, "_blank");
        } else if (data && data.fileName && data.content) {
          // If it returns a file content, we can create a blob and download
          const blob = new Blob([data.content], { type: "application/pdf" });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = data.fileName;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
        } else {
          // Fallback: if the response is a blob directly
          // This depends on how the API is implemented.
          // We might need to adjust based on actual API response.
          console.log("Download successful:", data);
        }
        setSelectedInvoiceId(null);
      },
      onError: (error) => {
        console.error("Error downloading invoice:", error);
        setSelectedInvoiceId(null);
      },
      onSettled: () => {
        setSelectedInvoiceId(null);
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Invoices</h2>
          <div className="flex items-center gap-3">
            {/* Placeholder for any buttons like "Upload Invoice" if needed */}
          </div>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-4 bg-gray-200 rounded w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Failed to load invoices. Please try again later.</p>
      </div>
    );
  }

  // Handle case where invoices might not be an array
  const invoicesArray = Array.isArray(invoices) ? invoices : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Invoices</h2>
        <div className="flex items-center gap-3">
          {/* Placeholder for any buttons like "Upload Invoice" if needed */}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex-1 lg:w-auto">
            <SearchInput 
              placeholder="Search invoices by number, student name, or amount..." 
              className="w-full"
            />
          </div>
          <div className="flex-1 lg:w-auto flex justify-end lg:justify-start">
            <InvoiceFilters />
          </div>
        </div>

        <InvoicesTable 
          invoices={invoicesArray}
          onDownloadInvoice={handleDownload}
          selectedInvoiceId={selectedInvoiceId}
        />
      </div>
    </div>
  );
};

export default CollegeInvoicesPage;