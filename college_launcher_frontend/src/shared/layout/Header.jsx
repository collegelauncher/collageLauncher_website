"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RiNotification3Line, RiUser3Line, RiMenuLine, RiLogoutBoxRLine } from "react-icons/ri";
import { useAuthContext } from "@/provider/AuthContext";

export default function Header({ onMenuToggle }) {
  const { user, logout } = useAuthContext();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const userName = user?.name || "Admin User";
  const userRole = typeof user?.role === 'string' ? user.role : user?.role?.value || "super_admin";
  const roleLabel = userRole?.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase()) || "Super Admin";

  return (
    <header className="h-16 bg-white border-b border-gray-200/60 sticky top-0 z-30 px-4 lg:px-6 flex items-center justify-between shadow-sm">
      {/* Left: Mobile Menu Button + Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <RiMenuLine className="text-xl" />
        </button>
        
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-semibold text-gray-800 tracking-tight hidden sm:block">
            Dashboard
            <span className="text-gray-400 mx-2">/</span>
            <span className="text-gray-600 font-medium">Overview</span>
          </h1>
        </div>
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-3">
        {/* Notification Button */}
        <Link href="/dashboard/notifications" className="relative p-2.5 rounded-xl text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all duration-200 group block">
          <RiNotification3Line className="text-xl group-hover:scale-105 transition-transform" />
          <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full border border-white"></span>
          </Link>

        {/* Profile Section */}
        <div className="relative">
          <div 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-3 pl-3 border-l border-gray-200 cursor-pointer select-none group"
          >
            <div className="hidden md:block text-right">
              <p className="text-sm font-semibold text-gray-800 group-hover:text-primary-600 transition-colors">{userName}</p>
              <p className="text-xs text-gray-500">{roleLabel}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary-100 to-primary-50 border border-primary-200 flex items-center justify-center text-primary-600 shadow-sm hover:shadow-md transition-shadow group-hover:border-primary-300">
              <RiUser3Line className="text-lg" />
            </div>
          </div>

          {isDropdownOpen && (
            <>
              {/* Overlay background to close the dropdown on clicking outside */}
              <div 
                className="fixed inset-0 z-40 cursor-default" 
                onClick={() => setIsDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-50 py-1.5 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="text-sm font-bold text-gray-900 truncate">{userName}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email || ""}</p>
                  <span className="inline-block mt-1 text-[10px] font-semibold bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full border border-primary-100">
                    {roleLabel}
                  </span>
                </div>
                <div className="p-1">
                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium text-left"
                  >
                    <RiLogoutBoxRLine className="text-lg" />
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
