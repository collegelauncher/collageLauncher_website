"use client";

import React from "react";
import { Inbox } from "lucide-react";

export const EmptyState = ({ 
  icon: Icon = Inbox, 
  title = "No data found", 
  description = "There are no items to display at the moment.", 
  actionButton,
  children 
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gray-50 text-gray-400 mb-4">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <p className="mt-1 text-sm text-gray-500 max-w-xs">{description}</p>
      {children && <div className="mt-4">{children}</div>}
      {actionButton && <div className="mt-6">{actionButton}</div>}
    </div>
  );
};

export default EmptyState;
