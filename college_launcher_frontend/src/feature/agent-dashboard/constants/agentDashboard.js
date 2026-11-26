// ─── Lead Status Options ──────────────────────────────────────────────────────
export const LEAD_STATUS_OPTIONS = [
  { value: "new", label: "New", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "contacted", label: "Contacted", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "qualified", label: "Qualified", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { value: "converted", label: "Converted", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "lost", label: "Lost", color: "bg-red-50 text-red-700 border-red-200" },
];

// ─── Lead Source Options ──────────────────────────────────────────────────────
export const LEAD_SOURCE_OPTIONS = [
  { value: "website", label: "Website" },
  { value: "referral", label: "Referral" },
  { value: "campaign", label: "Campaign" },
  { value: "manual", label: "Manual" },
  { value: "social", label: "Social" },
  { value: "google", label: "Google" },
  { value: "organic", label: "Organic" },
];

// ─── Commission Status Options ────────────────────────────────────────────────
export const COMMISSION_STATUS_OPTIONS = [
  { value: "pending", label: "Pending", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "approved", label: "Approved", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "paid", label: "Paid", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "rejected", label: "Rejected", color: "bg-red-50 text-red-700 border-red-200" },
];

// ─── Payout Status Options ────────────────────────────────────────────────────
export const PAYOUT_STATUS_OPTIONS = [
  { value: "pending", label: "Pending", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "approved", label: "Approved", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "processed", label: "Processed", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "rejected", label: "Rejected", color: "bg-red-50 text-red-700 border-red-200" },
];

// ─── KYC Document Types ───────────────────────────────────────────────────────
export const KYC_DOC_TYPES = [
  { value: "aadhaar", label: "Aadhaar Card" },
  { value: "pan", label: "PAN Card" },
  { value: "passport", label: "Passport" },
  { value: "voter_id", label: "Voter ID" },
  { value: "driving_license", label: "Driving License" },
  { value: "bank_statement", label: "Bank Statement" },
];

// ─── Notification Types ───────────────────────────────────────────────────────
export const NOTIFICATION_TYPE_OPTIONS = [
  { value: "system", label: "System" },
  { value: "application", label: "Application" },
  { value: "payment", label: "Payment" },
  { value: "commission", label: "Commission" },
  { value: "kyc", label: "KYC" },
  { value: "lead", label: "Lead" },
  { value: "alert", label: "Alert" },
];
