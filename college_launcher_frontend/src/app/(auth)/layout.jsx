"use client";

import React from "react";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-blue-600 tracking-tighter uppercase">College  Launcher</h1>
        </div>
        {children}
      </div>
    </div>
  );
}
