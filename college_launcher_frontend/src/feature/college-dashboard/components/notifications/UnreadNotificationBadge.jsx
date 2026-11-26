"use client";

import React from "react";

export const UnreadNotificationBadge = ({ count = 0 }) => {
  if (count <= 0) return null;

  return (
    <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full">
      {count}
    </span>
  );
};

export default UnreadNotificationBadge;
