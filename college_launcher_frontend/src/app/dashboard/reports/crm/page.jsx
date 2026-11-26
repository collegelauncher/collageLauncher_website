"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/services/axios";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import { RiArrowLeftLine, RiFilter3Line, RiDownloadLine,  } from "react-icons/ri";

const fetchFunnelData = async () => {
  // Assuming this is fetched from the backend or the generic dashboard stats
  const { data } = await api.get("/super-admin/dashboard/summary");
  return data?.data || {};
};

export default function CrmFunnelPage() {
  const router = useRouter();

  const { data: stats, isLoading } = useQuery({
    queryKey: ["crm-funnel"],
    queryFn: fetchFunnelData,
  });

  const funnelData = useMemo(() => {
    if (!stats) return [];
    
    const visitors = stats.totalVisitors || 5000; // Mock default if not present
    const leads = stats.totalLeads || 0;
    const qualified = stats.qualifiedLeads || 0;
    const applications = stats.totalApplications || 0;
    const admissions = stats.totalAdmissions || 0;

    return [
      { id: "visitors", label: "Unique Visitors", value: visitors, color: "bg-blue-500" },
      { id: "leads", label: "Total Leads", value: leads, color: "bg-indigo-500" },
      { id: "qualified", label: "Qualified Leads", value: qualified, color: "bg-purple-500" },
      { id: "applications", label: "Applications Started", value: applications, color: "bg-amber-500" },
      { id: "admissions", label: "Successful Admissions", value: admissions, color: "bg-emerald-500" },
    ];
  }, [stats]);

  const maxVal = Math.max(...funnelData.map(d => d.value), 1);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/dashboard/reports")}
            className="p-2.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-all shadow-sm"
          >
            <RiArrowLeftLine className="text-xl text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <RiFilter3Line className="text-primary-600" /> CRM Funnel Analytics
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-0.5">
              Track conversion rates from Visitor to Admission.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <RiFilter3Line /> Filter
          </Button>
          <Button variant="outline" className="gap-2">
            <RiDownloadLine /> Export PDF
          </Button>
        </div>
      </div>

      <Card className="p-8">
        <h3 className="text-lg font-bold text-gray-900 mb-8 text-center">Conversion Funnel</h3>
        
        <div className="space-y-4 max-w-3xl mx-auto">
          {funnelData.map((stage, index) => {
            const widthPct = Math.max((stage.value / maxVal) * 100, 5); // min 5% width for visibility
            const dropoff = index > 0 ? funnelData[index - 1].value - stage.value : 0;
            const dropoffPct = index > 0 && funnelData[index-1].value > 0 ? Math.round((stage.value / funnelData[index-1].value) * 100) : 100;

            return (
              <div key={stage.id} className="relative">
                {/* Dropoff Indicator */}
                {index > 0 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gray-100 px-3 py-1 rounded-full text-[10px] font-bold text-gray-500 border border-gray-200 z-10 shadow-sm">
                    ↓ {dropoffPct}% conversion
                  </div>
                )}
                
                <div className="flex flex-col items-center group">
                  <div 
                    className={`h-16 ${stage.color} rounded-lg flex items-center justify-between px-6 shadow-md transition-all duration-500 hover:scale-[1.02] cursor-pointer`}
                    style={{ width: `${widthPct}%`, minWidth: '200px' }}
                  >
                    <span className="font-bold text-white tracking-wide text-sm md:text-base">{stage.label}</span>
                    <span className="font-black text-white text-lg md:text-xl">{stage.value.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-gray-100">
          <div className="text-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Visitor to Lead</p>
            <p className="text-2xl font-black text-primary-600">
              {funnelData[0].value > 0 ? Math.round((funnelData[1].value / funnelData[0].value) * 100) : 0}%
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Lead to Application</p>
            <p className="text-2xl font-black text-amber-600">
              {funnelData[1].value > 0 ? Math.round((funnelData[3].value / funnelData[1].value) * 100) : 0}%
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Total Conversion</p>
            <p className="text-2xl font-black text-emerald-600">
              {funnelData[0].value > 0 ? Math.round((funnelData[4].value / funnelData[0].value) * 100) : 0}%
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
