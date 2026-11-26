"use client";

import React from "react";
import { useUserActivity } from "../hooks/useUser";
import Card from "@/shared/components/ui/Card";
import {
  RiCloseLine,
  RiPulseLine,
  RiLoader4Line,
  RiTimeLine,
} from "react-icons/ri";

const ACTION_COLORS = {
  create: "bg-emerald-50 text-emerald-700 border-emerald-200",
  update: "bg-blue-50 text-blue-700 border-blue-200",
  delete: "bg-red-50 text-red-700 border-red-200",
  login: "bg-purple-50 text-purple-700 border-purple-200",
  logout: "bg-gray-100 text-gray-600 border-gray-200",
};

function ActionBadge({ action }) {
  const key = action?.toLowerCase().split(" ")[0];
  const cls =
    ACTION_COLORS[key] || "bg-gray-100 text-gray-600 border-gray-200";
  return (
    <span
      className={`inline-flex px-2.5 py-0.5 rounded-md border text-xs font-semibold ${cls}`}
    >
      {action || "—"}
    </span>
  );
}

const UserActivityModal = ({ isOpen, userId, userName, onClose }) => {
  const { data: activities, isLoading, isError } = useUserActivity(
    isOpen ? userId : null
  );

  if (!isOpen) return null;

  const logs = Array.isArray(activities) ? activities : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-2xl p-0 overflow-hidden shadow-2xl border-none max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary-50 flex items-center justify-center">
              <RiPulseLine className="text-xl text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900 tracking-tight">
                User Activity
              </h2>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                Recent actions for{" "}
                <span className="font-semibold text-gray-700">{userName}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            type="button"
          >
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-4 bg-gray-50/30">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <RiLoader4Line className="text-3xl animate-spin mb-2" />
              <p className="text-sm font-medium">Loading activity...</p>
            </div>
          )}

          {isError && (
            <p className="text-center text-sm text-red-600 py-12 font-medium">
              Failed to load activity. Please try again.
            </p>
          )}

          {!isLoading && !isError && logs.length === 0 && (
            <p className="text-center text-sm text-gray-500 py-12 font-medium">
              No activity recorded for this user.
            </p>
          )}

          {!isLoading && !isError && logs.length > 0 && (
            <ul className="space-y-3">
              {logs.map((log, index) => (
                <li
                  key={log._id || index}
                  className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <ActionBadge action={log.action} />
                    {log.type && (
                      <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                        {log.type}
                      </span>
                    )}
                  </div>
                  {log.description && (
                    <p className="text-sm text-gray-700 mb-2">
                      {log.description}
                    </p>
                  )}
                  <div className="flex items-center gap-1 text-xs text-gray-400 font-medium">
                    <RiTimeLine />
                    {log.createdAt
                      ? new Date(log.createdAt).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
    </div>
  );
};

export default UserActivityModal;
