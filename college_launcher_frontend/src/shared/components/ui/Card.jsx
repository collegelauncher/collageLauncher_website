import React from "react";

export default function Card({ children, className = "", padding = true, ...props }) {
  return (
    <div className={`
      bg-white rounded-xl border border-gray-200 shadow-sm
      hover:shadow-md transition-shadow duration-200
      ${padding ? 'p-6' : ''}
      ${className}
    `} {...props}>
      {children}
    </div>
  );
}
