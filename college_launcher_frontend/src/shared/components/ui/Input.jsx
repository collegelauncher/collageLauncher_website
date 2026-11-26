import React, { forwardRef } from "react";

const Input = forwardRef(({
  label,
  error,
  icon: Icon,
  className = "",
  ...props
}, ref) => {
  return (
    <div className="w-full space-y-1.5">
      {/* Label */}
      {label && (
        <label className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      {/* Input Wrapper */}
      <div className="relative group">
        {/* Icon */}
        {Icon && (
          <div
            className="
              pointer-events-none
              absolute left-4 top-1/2 z-10
              -translate-y-1/2
              text-gray-400
              transition-colors duration-200
              group-focus-within:text-primary-500
            "
          >
            <Icon className="h-5 w-5" />
          </div>
        )}

        {/* Input */}
        <input
          {...props}
          ref={ref}
          className={`
            w-full rounded-xl border border-gray-200
            bg-white py-3 pr-4
            ${Icon ? "pl-12" : "pl-4"}
            text-sm text-gray-900
            placeholder:text-gray-400
            outline-none transition-all duration-200

            hover:border-gray-300

            focus:border-primary-500
            focus:ring-4 focus:ring-primary-500/10

            disabled:cursor-not-allowed
            disabled:bg-gray-50
            disabled:text-gray-500

            ${error
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
              : ""
            }

            ${className}
          `}
        />
      </div>

      {/* Error */}
      {error && (
        <p className="mt-1.5 text-sm font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
});

Input.displayName = "Input";

export default Input;

