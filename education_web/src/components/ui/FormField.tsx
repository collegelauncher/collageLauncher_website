import { cn } from "@/lib/utils";
import { forwardRef } from "react";

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  required?: boolean;
  icon?: React.ReactNode;
  hint?: string;
}

/**
 * FormField — labeled input with optional icon, error message, and hint.
 * Replaces the repeated label + input pattern used in 21+ places.
 *
 * Usage:
 *   <FormField label="Full Name" {...register("name")} error={errors.name?.message} />
 */
export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, error, required, icon, hint, className, id, ...props }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="w-full">
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-semibold text-foreground"
        >
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>

        <div className="relative">
          {icon && (
            <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">
              {icon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={cn(
              "flex h-11 w-full rounded-xl border-2 bg-background px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground",
              "focus:outline-none focus:ring-2 focus:ring-offset-1 transition-all duration-200",
              "disabled:cursor-not-allowed disabled:opacity-50",
              icon && "pl-10",
              error
                ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                : "border-input focus:border-accent focus:ring-accent/20",
              className
            )}
            {...props}
          />
        </div>

        {error && (
          <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
            <span className="inline-block h-3 w-3 shrink-0">⚠</span>
            {error}
          </p>
        )}
        {hint && !error && (
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        )}
      </div>
    );
  }
);

FormField.displayName = "FormField";
