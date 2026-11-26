"use client";

import React, { useState } from "react";
import InvoiceList from "@/feature/finance/components/InvoiceList";
import InvoiceStats from "@/feature/finance/components/InvoiceStats";
import InvoiceFormModal from "@/feature/finance/components/InvoiceFormModal";
import { useCreateInvoice } from "@/feature/finance/hooks/useInvoice";
import { useUsers } from "@/feature/user/hooks/useUser";

const InvoicesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const createInvoiceMutation = useCreateInvoice();

  // Fetch users for the dropdown
  const { data: usersData } = useUsers({ limit: 1000 });
  const users = usersData?.data || [];

  const handleCreateInvoice = async (formData) => {
    try {
      await createInvoiceMutation.mutateAsync(formData);
      setIsModalOpen(false);
    } catch (err) {
      console.error("Failed to create invoice", err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Invoice Management</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">View and manage all invoices.</p>
        </div>
      </div>

      <InvoiceStats />

      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <InvoiceList onOpenInvoiceForm={() => setIsModalOpen(true)} />
      </div>

      <InvoiceFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateInvoice}
        isLoading={createInvoiceMutation.isPending}
        users={users}
      />
    </div>
  );
};

export default InvoicesPage;