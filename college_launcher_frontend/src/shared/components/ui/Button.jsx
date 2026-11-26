import React from "react";
import { RiLoader4Line } from "react-icons/ri";

export default function Button({
  children,
  title,
  type = "button",
  loading = false,
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  ...props
}) {
  const variants = {
    primary: "bg-primary-600 hover:bg-primary-700 text-white shadow-sm shadow-primary-200/50 hover:shadow-md hover:shadow-primary-200/50 transition-all duration-200 ease-in-out",
    secondary: "bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-200 hover:border-gray-300 transition-all duration-200 ease-in-out",
    danger: "bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-200/50 hover:shadow-md hover:shadow-red-200/50 transition-all duration-200 ease-in-out",
    outline: "bg-transparent border border-gray-300 hover:bg-gray-50 text-gray-700 hover:border-gray-400 transition-all duration-200 ease-in-out",
    ghost: "bg-transparent hover:bg-gray-50 text-gray-600 hover:text-gray-800 transition-all duration-200 ease-in-out",
    soft: "bg-primary-50 hover:bg-primary-100 text-primary-700 border border-primary-200 hover:border-primary-300 transition-all duration-200 ease-in-out"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs font-medium",
    md: "px-4 py-2.5 text-sm font-medium",
    lg: "px-6 py-3 text-base font-medium"
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2
        font-medium transition-all duration-200 ease-in-out
        rounded-xl
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
        focus:ring-offset-primary-50
        hover:translate-y-[-1px]
        active:translate-y-[0px]
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <RiLoader4Line className="animate-spin text-lg" />
      ) : (
        <>
          {children || title}
        </>
      )}
    </button>
  );
}