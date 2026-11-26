"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useLeads, useUpdateLeadStatus } from "../hooks/useLead";
import LeadTemperatureBadge from "./LeadTemperatureBadge";
import { RiUserLine, RiPhoneLine, RiDraggable } from "react-icons/ri";

const KANBAN_COLUMNS = [
  { id: "new", label: "New", color: "border-blue-200 bg-blue-50/50 text-blue-800" },
  { id: "contacted", label: "Contacted", color: "border-indigo-200 bg-indigo-50/50 text-indigo-800" },
  { id: "qualified", label: "Qualified", color: "border-purple-200 bg-purple-50/50 text-purple-800" },
  { id: "counselling", label: "Counselling", color: "border-pink-200 bg-pink-50/50 text-pink-800" },
  { id: "interested", label: "Interested", color: "border-orange-200 bg-orange-50/50 text-orange-800" },
  { id: "application_started", label: "Application Started", color: "border-amber-200 bg-amber-50/50 text-amber-800" },
  { id: "application_submitted", label: "Application Submitted", color: "border-teal-200 bg-teal-50/50 text-teal-800" },
  { id: "converted", label: "Converted", color: "border-emerald-200 bg-emerald-50/50 text-emerald-800" },
  { id: "lost", label: "Lost", color: "border-gray-200 bg-gray-50/50 text-gray-800" },
];

const LeadPipeline = () => {
  const router = useRouter();
  // Fetch a larger limit for the pipeline view
  const { data, isLoading } = useLeads({ limit: 100 });
  const statusMutation = useUpdateLeadStatus();

  const leads = data?.data || [];

  const handleDragStart = (e, leadId) => {
    e.dataTransfer.setData("leadId", leadId);
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData("leadId");
    if (!leadId) return;

    const lead = leads.find((l) => l._id === leadId);
    if (lead && lead.status !== targetStatus) {
      statusMutation.mutate({ id: leadId, status: targetStatus });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-6 h-[calc(100vh-180px)] snap-x">
      {KANBAN_COLUMNS.map((column) => {
        const columnLeads = leads.filter((l) => (l.status || "new") === column.id);

        return (
          <div
            key={column.id}
            className="flex flex-col flex-none w-80 bg-gray-50/50 rounded-xl border border-gray-200 snap-center"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            {/* Column Header */}
            <div className={`px-4 py-3 border-b-2 ${column.color} flex justify-between items-center bg-white rounded-t-xl`}>
              <h3 className="font-semibold text-sm">{column.label}</h3>
              <span className="text-xs font-bold bg-white px-2 py-0.5 rounded-full shadow-sm">
                {columnLeads.length}
              </span>
            </div>

            {/* Column Body */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {columnLeads.map((lead) => (
                <div
                  key={lead._id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, lead._id)}
                  onClick={() => router.push(`/dashboard/leads/${lead._id}`)}
                  className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing transition-all hover:border-primary-300"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                        <RiUserLine />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">
                          {lead.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {lead.courseInterest || lead.courseName || "General"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <LeadTemperatureBadge score={lead.leadScore || 0} />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                      {lead.source}
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <RiPhoneLine />
                      {lead.phone}
                    </div>
                    {lead.assignedTo?.name ? (
                      <div className="text-[10px] bg-gray-100 px-2 py-1 rounded text-gray-600 font-medium truncate max-w-[80px]">
                        {lead.assignedTo.name}
                      </div>
                    ) : (
                      <div className="text-[10px] bg-red-50 text-red-600 px-2 py-1 rounded font-medium">
                        Unassigned
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {columnLeads.length === 0 && (
                <div className="h-20 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg">
                  <p className="text-xs text-gray-400 font-medium">Drop leads here</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LeadPipeline;
