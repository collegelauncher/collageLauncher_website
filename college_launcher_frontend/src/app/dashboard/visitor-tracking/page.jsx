"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RiCompassLine, RiTimeLine, RiUser3Line, RiGlobalLine, RiRefreshLine } from "react-icons/ri";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import api from "@/services/axios";

export default function VisitorTrackingPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["visitor-events"],
    queryFn: async () => {
      try {
        const res = await api.get("/public/crm/tracking/events?limit=50");
        return res.data?.data || [];
      } catch (err) {
        console.error("Error fetching visitor events:", err);
        return [];
      }
    },
    refetchInterval: 5000, // Auto refresh every 5 seconds
  });

  const events = Array.isArray(data) ? data : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-200">
            <RiCompassLine className="text-emerald-600 text-xl" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Live Website Visitor Tracking</h1>
            <p className="text-sm text-gray-500">Real-time student browsing sessions & pageview activity</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => refetch()} className="w-auto px-4 gap-2">
          <RiRefreshLine /> Refresh Live Feed
        </Button>
      </div>

      <Card className="p-6 overflow-hidden">
        {isLoading ? (
          <p className="text-center text-gray-500 py-10">Loading live visitor track...</p>
        ) : events.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <RiGlobalLine className="text-4xl mx-auto mb-3 opacity-30" />
            <p className="font-medium">No live visitor activity captured yet</p>
            <p className="text-xs text-gray-400 mt-1">Open collegelauncher.in on port 3000 to trigger live visitor tracking events.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((ev, idx) => (
              <div key={ev._id || idx} className="p-4 bg-white border border-gray-100 hover:border-gray-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm transition-all shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                    <RiUser3Line />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">{ev.collegeName || ev.title || 'Page View'}</span>
                      {ev.courseName && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded border border-indigo-100">{ev.courseName}</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 font-mono mt-0.5">{ev.path || ev.url || '/'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500 shrink-0">
                  {ev.durationSeconds > 0 && (
                    <span className="font-semibold text-gray-700">{ev.durationSeconds}s duration</span>
                  )}
                  <span className="flex items-center gap-1 text-gray-400">
                    <RiTimeLine />
                    {ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString() : 'Just now'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
