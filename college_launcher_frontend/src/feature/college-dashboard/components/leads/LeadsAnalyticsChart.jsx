"use client";

import React from "react";

export const LeadsAnalyticsChart = ({ leads = [], data }) => {
  // Support both passed-in raw leads array or pre-calculated breakdown data
  const leadsArray = Array.isArray(leads) ? leads : [];
  
  let sourceBreakdown = [];
  if (data && Array.isArray(data.sourceBreakdown)) {
    sourceBreakdown = data.sourceBreakdown;
  } else if (leadsArray.length > 0) {
    // Dynamically calculate from raw leads array
    const counts = {};
    leadsArray.forEach((lead) => {
      const src = lead.source || "Direct / Unknown";
      counts[src] = (counts[src] || 0) + 1;
    });
    sourceBreakdown = Object.entries(counts).map(([source, count]) => ({
      source,
      count,
    }));
  }

  if (sourceBreakdown.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Leads Analytics</h2>
        <p className="text-sm text-gray-500 text-center py-4">No analytics data available</p>
      </div>
    );
  }

  // Find the max count for scaling the bars
  const maxCount = Math.max(...sourceBreakdown.map((item) => item.count));

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
      <h2 className="text-lg font-bold text-gray-900 mb-6">Leads by Source</h2>
      <div className="space-y-4">
        {sourceBreakdown.map((item, index) => {
          const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
          return (
            <div key={index} className="flex items-center gap-4">
              <div className="w-24 text-sm text-gray-600 font-medium truncate">
                {item.source}
              </div>
              <div className="flex-1 bg-gray-100 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <div className="w-12 text-right text-sm font-semibold text-gray-900">
                {item.count}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeadsAnalyticsChart;