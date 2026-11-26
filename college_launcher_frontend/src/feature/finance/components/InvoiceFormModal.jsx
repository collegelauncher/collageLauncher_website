"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Modal from "@/shared/components/common/Model";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";

const invoiceSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  items: z.array(z.object({
    description: z.string().min(1, "Description required"),
    quantity: z.coerce.number().min(1),
    unitPrice: z.coerce.number().min(0),
    amount: z.coerce.number().min(0)
  })).min(1, "At least one item required"),
  subtotal: z.coerce.number().min(0),
  taxRate: z.coerce.number().min(0).max(100),
  tax: z.coerce.number().min(0),
  total: z.coerce.number().min(0),
  dueDate: z.string().optional().or(z.literal("")),
  notes: z.string().optional()
});

const InvoiceFormModal = ({ isOpen, onClose, onSubmit, isLoading, users = [] }) => {
  const { register, handleSubmit, reset, watch } = useForm({
    resolver: zodResolver(invoiceSchema)
  });

  const items = watch("items") || [{ description: "", quantity: 1, unitPrice: 0, amount: 0 }];

  const addItem = () => {
    const newItems = [...items, { description: "", quantity: 1, unitPrice: 0, amount: 0 }];
    reset({ ...watch(), items: newItems });
  };

  const removeItem = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    reset({ ...watch(), items: newItems.length ? newItems : [{ description: "", quantity: 1, unitPrice: 0, amount: 0 }] });
  };

  const handleFormSubmit = (data) => {
    onSubmit(data);
    reset();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Invoice" size="lg">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">User</label>
          <select {...register("userId")} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
            <option value="">Select User</option>
            {users.map(user => (
              <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">Items</label>
            <Button type="button" onClick={addItem} size="sm">Add Item</Button>
          </div>
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-4 gap-2 mb-2">
              <Input {...register(`items.${index}.description`)} placeholder="Description" />
              <Input {...register(`items.${index}.quantity`)} type="number" placeholder="Qty" />
              <Input {...register(`items.${index}.unitPrice`)} type="number" placeholder="Unit Price" />
              <div className="flex gap-1">
                <Input {...register(`items.${index}.amount`)} type="number" placeholder="Amount" />
                {items.length > 1 && (
                  <Button type="button" onClick={() => removeItem(index)} size="sm" variant="outline">×</Button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Input {...register("subtotal")} type="number" label="Subtotal" />
          <Input {...register("taxRate")} type="number" label="Tax Rate (%)" />
          <Input {...register("tax")} type="number" label="Tax Amount" />
        </div>

        <Input {...register("total")} type="number" label="Total" />

        <Input {...register("dueDate")} type="date" label="Due Date" />

        <textarea {...register("notes")} placeholder="Notes" className="w-full px-3 py-2 border border-gray-300 rounded-lg" rows={3} />

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isLoading}>Create Invoice</Button>
        </div>
      </form>
    </Modal>
  );
};

export default InvoiceFormModal;