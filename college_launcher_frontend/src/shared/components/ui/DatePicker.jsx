import React from "react";

export default function DatePicker({
  label,
  value,
  onValueChange,
  className = "",
  placeholder = "Select date",
  ...props
}) {
  // Convert a Date object → YYYY-MM-DD string for the native input
  const dateStr = value instanceof Date
    ? value.toISOString().split("T")[0]
    : "";

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-gray-700 block">
          {label}
        </label>
      )}
      <input
        type="date"
        value={dateStr}
        onChange={(e) => {
          const raw = e.target.value;
          onValueChange?.(raw ? new Date(raw + "T00:00:00") : null);
        }}
        placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 bg-white py-3 px-4 text-sm text-gray-900 outline-none transition-all duration-200 hover:border-gray-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
        {...props}
      />
    </div>
  );
}
