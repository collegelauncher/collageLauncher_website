"use client";

import React, { useState, useEffect } from "react";
import { RiErrorWarningLine } from "react-icons/ri";
import Button from "./Button";

export default function PromptModal({
  isOpen,
  title = "Enter Details",
  message = "Please provide the requested information.",
  placeholder = "Enter reason...",
  confirmLabel = "Submit",
  cancelLabel = "Cancel",
  confirmVariant = "danger",
  onConfirm,
  onCancel,
  isLoading = false,
  required = true,
  value: propValue,
  onValueChange,
}) {
  const [internalValue, setInternalValue] = useState("");
  const [error, setError] = useState("");
  
  const isControlled = propValue !== undefined;
  const value = isControlled ? propValue : internalValue;

  useEffect(() => {
    if (isOpen && !isControlled) {
      setInternalValue("");
      setError("");
    }
  }, [isOpen, isControlled]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    if (isControlled && onValueChange) {
      onValueChange(e.target.value);
    } else {
      setInternalValue(e.target.value);
    }
    if (error) setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (required && !value.trim()) {
      setError("This field is required");
      return;
    }
    onConfirm(value);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Panel */}
      <div className="relative z-10 bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fadeIn">
        <form onSubmit={handleSubmit}>
          {/* Icon */}
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-amber-50 mx-auto mb-4">
            <RiErrorWarningLine className="text-amber-500 text-2xl" />
          </div>

          {/* Title */}
          <h2 className="text-lg font-bold text-gray-900 text-center mb-2">
            {title}
          </h2>

          {/* Message */}
          <p className="text-sm text-gray-500 text-center mb-4">{message}</p>

          {/* Text Input */}
          <div className="mb-6">
            <textarea
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500"
              rows={3}
              placeholder={placeholder}
              value={value}
              onChange={handleChange}
              disabled={isLoading}
            />
            {error && <p className="text-xs text-red-500 mt-1 font-medium">{error}</p>}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onCancel}
              disabled={isLoading}
            >
              {cancelLabel}
            </Button>
            <Button
              type="submit"
              variant={confirmVariant}
              className="flex-1"
              loading={isLoading}
              disabled={required && !value.trim()}
            >
              {confirmLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
