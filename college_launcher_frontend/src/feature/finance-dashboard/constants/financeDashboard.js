// ─── Payment Status Options ───────────────────────────────────────────────────
export const PAYMENT_STATUS_OPTIONS = [
  { value: "success",  label: "Success",  color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "pending",  label: "Pending",  color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "failed",   label: "Failed",   color: "bg-red-50 text-red-700 border-red-200" },
  { value: "refunded", label: "Refunded", color: "bg-purple-50 text-purple-700 border-purple-200" },
];

// ─── Payment Type Options ─────────────────────────────────────────────────────
export const PAYMENT_TYPE_OPTIONS = [
  { value: "application_fee", label: "Application Fee" },
  { value: "admission_fee",   label: "Admission Fee" },
  { value: "counseling_fee",  label: "Counseling Fee" },
  { value: "listing_fee",     label: "Listing Fee" },
];

// ─── Invoice Status Options ───────────────────────────────────────────────────
export const INVOICE_STATUS_OPTIONS = [
  { value: "draft",      label: "Draft",      color: "bg-gray-50 text-gray-600 border-gray-200" },
  { value: "pending",    label: "Pending",    color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "paid",       label: "Paid",       color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "unpaid",     label: "Unpaid",     color: "bg-red-50 text-red-700 border-red-200" },
  { value: "cancelled",  label: "Cancelled",  color: "bg-gray-50 text-gray-500 border-gray-200" },
];

// ─── Refund Status Options ────────────────────────────────────────────────────
export const REFUND_STATUS_OPTIONS = [
  { value: "pending",   label: "Pending",   color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "paid",      label: "Paid",      color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "cancelled", label: "Cancelled", color: "bg-gray-50 text-gray-500 border-gray-200" },
];

// ─── Commission Status Options ────────────────────────────────────────────────
export const COMMISSION_STATUS_OPTIONS = [
  { value: "pending",  label: "Pending",  color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "approved", label: "Approved", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "paid",     label: "Paid",     color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "rejected", label: "Rejected", color: "bg-red-50 text-red-700 border-red-200" },
];

// ─── Payout Status Options ────────────────────────────────────────────────────
export const PAYOUT_STATUS_OPTIONS = [
  { value: "pending",   label: "Pending",   color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "approved",  label: "Approved",  color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "processed", label: "Processed", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "rejected",  label: "Rejected",  color: "bg-red-50 text-red-700 border-red-200" },
];

// ─── Transaction Type Options ─────────────────────────────────────────────────
export const TRANSACTION_TYPE_OPTIONS = [
  { value: "credit", label: "Credit", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "debit",  label: "Debit",  color: "bg-red-50 text-red-700 border-red-200" },
];

// ─── Notification Type Options ────────────────────────────────────────────────
export const NOTIFICATION_TYPE_OPTIONS = [
  { value: "payment",    label: "Payment" },
  { value: "commission", label: "Commission" },
  { value: "system",     label: "System" },
  { value: "alert",      label: "Alert" },
];
