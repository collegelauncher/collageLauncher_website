"use client";

import React from "react";
import { useAuth } from "@/feature/auth/hooks/useAuth";
import ProtectedRoute from "@/feature/auth/component/ProtectedRoute";

import Link from "next/link";
import { 
  RiUserLine, 
  RiMailLine, 
  RiPhoneLine, 
  RiShieldCheckLine, 
  RiTimeLine,
  RiLogoutBoxRLine,
  RiSettings4Line,
  RiCheckboxCircleLine,
  RiCloseCircleLine
} from "react-icons/ri";

export default function ProfilePage() {
  const { user, logout } = useAuth();

  const getKycStatusColor = (status) => {
    switch (status) {
      case "approved": return "text-green-500 bg-green-500/10 border-green-500/20";
      case "pending": return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20";
      case "rejected": return "text-red-500 bg-red-500/10 border-red-500/20";
      default: return "text-slate-500 bg-slate-500/10 border-slate-500/20";
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/50 p-8 rounded-3xl border border-slate-800 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center gap-6">
              <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-4xl font-bold shadow-xl">
                {user?.name?.charAt(0) || <RiUserLine />}
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight">{user?.name}</h1>
                <p className="text-slate-400 font-medium capitalize flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                  {user?.role?.replace("_", " ")}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link
                href="/profile/change-password"
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all border border-slate-700"
              >
                <RiSettings4Line /> Change Password
              </Link>
              <button
                onClick={() => logout()}
                className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all border border-red-500/20"
              >
                <RiLogoutBoxRLine /> Logout
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Contact Information */}
            <div className="md:col-span-2 space-y-6">
              <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 backdrop-blur-xl shadow-2xl space-y-6">
                <h3 className="text-xl font-bold border-b border-slate-800 pb-4">Personal Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email Address</p>
                    <div className="flex items-center gap-2 text-lg text-slate-200">
                      <RiMailLine className="text-blue-500" />
                      {user?.email}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone Number</p>
                    <div className="flex items-center gap-2 text-lg text-slate-200">
                      <RiPhoneLine className="text-blue-500" />
                      {user?.phone}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats/Extra info */}
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 backdrop-blur-xl shadow-2xl">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Member Since</p>
                  <div className="flex items-center gap-2 text-lg text-slate-200">
                    <RiTimeLine className="text-blue-500" />
                    {new Date(user?.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 backdrop-blur-xl shadow-2xl">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Last Login</p>
                  <div className="flex items-center gap-2 text-lg text-slate-200">
                    <RiShieldCheckLine className="text-blue-500" />
                    {new Date(user?.lastLogin).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Status Section */}
            <div className="space-y-6">
              <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 backdrop-blur-xl shadow-2xl">
                <h3 className="text-xl font-bold mb-6">Status</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-2xl border border-slate-700">
                    <span className="text-slate-400">Email Verified</span>
                    {user?.isVerified ? (
                      <RiCheckboxCircleLine className="text-green-500 text-2xl" />
                    ) : (
                      <RiCloseCircleLine className="text-red-500 text-2xl" />
                    )}
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700">
                    <span className="text-slate-400 block mb-2">KYC Status</span>
                    <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold border capitalize ${getKycStatusColor(user?.kycStatus)}`}>
                      {user?.kycStatus?.replace("_", " ") || "Not Submitted"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
