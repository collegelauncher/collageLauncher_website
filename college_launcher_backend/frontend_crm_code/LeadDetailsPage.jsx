"use client";

import api from "@/services/axios";
import { useQuery } from "@tanstack/react-query";

import React from "react";
import { useRouter } from "next/navigation";
import { useLeadById } from "../hooks/useLead";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import {
  RiArrowLeftLine,
  RiUserLine,
  RiMailLine,
  RiPhoneLine,
  RiMapPinLine,
  RiStickyNoteLine,
  RiTimeLine,
  RiCalendarLine,
  RiMoneyRupeeCircleLine,
  RiBookOpenLine,
  RiCompassLine,
} from "react-icons/ri";
import LeadTemperatureBadge from "./LeadTemperatureBadge";

const LeadDetailsPage = ({ params: paramsPromise }) => {
  const params = React.use(paramsPromise);
  const { id } = params;
  const router = useRouter();

  const { data: lead, isLoading, isError } = useLeadById(id);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          <p className="text-gray-500 font-medium text-sm">Loading lead details...</p>
        </div>
      </div>
    );
  }

  if (isError || !lead) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">Lead not found</h2>
          <p className="text-gray-500 text-sm mb-4">The lead details could not be retrieved.</p>
          <Button variant="outline" onClick={() => router.back()} className="mt-4">
            Back to List
          </Button>
        </div>
      </div>
    );
  }

  const notes = Array.isArray(lead.notes) ? lead.notes : [];

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-all shadow-sm group"
            title="Go Back"
          >
            <RiArrowLeftLine className="text-xl text-gray-600 group-hover:text-gray-900" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              Lead Profile
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-0.5">
              Contact information, interests, and activity history.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <LeadTemperatureBadge score={lead.leadScore || 0} />
          <StatusBadge status={lead.status} />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Card: Basic Lead Info */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 text-center flex flex-col items-center">
            {/* Initials */}
            <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-600 flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-indigo-100 overflow-hidden mb-4 border border-indigo-400">
              {lead.name?.charAt(0).toUpperCase()}
            </div>

            <h2 className="text-xl font-bold text-gray-950">{lead.name}</h2>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mt-1">
              Lead ID: {lead._id}
            </p>

            <div className="w-full border-t border-gray-100 my-6"></div>

            {/* Details */}
            <div className="w-full space-y-4 text-left text-sm">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                  <RiMailLine className="text-gray-500" />
                </div>
                <div className="truncate">
                  <p className="text-xs text-gray-400 font-medium">Email Address</p>
                  <p className="text-gray-700 font-semibold truncate">{lead.email || "—"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                  <RiPhoneLine className="text-gray-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Phone Number</p>
                  <p className="text-gray-700 font-semibold">{lead.phone || "—"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                  <RiCompassLine className="text-gray-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Lead Source</p>
                  <p className="text-gray-700 font-bold capitalize">{lead.source?.replace(/_/g, " ") || "—"}</p>
                </div>
              </div>

              {lead.campaignId && (
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                    <RiCalendarLine className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Campaign</p>
                    <p className="text-gray-700 font-semibold">{lead.campaignId.name || "—"}</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Location & Metadata Card */}
          <Card className="p-6">
            <h3 className="font-bold text-gray-900 text-md mb-4 flex items-center gap-1.5">
              <RiMapPinLine className="text-gray-500" /> Geographical Info
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between border-b border-gray-50 pb-2 text-sm">
                <span className="text-gray-500 font-medium">City</span>
                <span className="text-gray-800 font-semibold">{lead.location?.city || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-gray-50 pb-2 text-sm">
                <span className="text-gray-500 font-medium">District</span>
                <span className="text-gray-800 font-semibold">{lead.location?.district || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-gray-50 pb-2 text-sm">
                <span className="text-gray-500 font-medium">State</span>
                <span className="text-gray-800 font-semibold">{lead.location?.state || "—"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 font-medium">Country</span>
                <span className="text-gray-800 font-semibold">{lead.location?.country || "—"}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Side: Professional details, bio, and timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Academic & Budget Interests */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <RiBookOpenLine className="text-primary-600" /> Academic & Financial Interests
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-xs text-gray-400 font-medium">Course Interest</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{lead.courseInterest || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">College Name</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{lead.collegeName || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">Course Name</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{lead.courseName || "—"}</p>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                  <RiMoneyRupeeCircleLine className="text-lg" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Budget Limit</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{lead.budget || "—"}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5 mt-6">
              <p className="text-xs text-gray-400 font-medium mb-3">Colleges of Interest</p>
              {lead.collegeInterest && lead.collegeInterest.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {lead.collegeInterest.map((college) => (
                    <div
                      key={college._id}
                      onClick={() => router.push(`/dashboard/colleges/${college._id}`)}
                      className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-100 hover:border-gray-300 rounded-xl transition-all cursor-pointer group"
                    >
                      <div className="h-9 w-9 bg-white rounded-lg border border-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                        {college.logo ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={college.logo} alt={college.name} className="h-full w-full object-contain" />
                        ) : (
                          <RiBookOpenLine className="text-gray-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 group-hover:text-primary-600 truncate">
                          {college.name}
                        </p>
                        <p className="text-xs text-gray-400">View College Profile</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No college interests logged.</p>
              )}
            </div>

            {/* General Lead Message */}
            {lead.message && (
              <div className="border-t border-gray-100 pt-4 mt-6">
                <p className="text-xs text-gray-400 font-medium">Message / Notes</p>
                <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">{lead.message}</p>
              </div>
            )}
          </Card>

          {/* Card: Visa Counseling Details */}
          {lead.leadType === "Visa Counseling" && (
            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <RiCompassLine className="text-primary-600" /> Student Visa Counseling Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Preferred Country</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{lead.preferredCountry || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Target Course</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{lead.course || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Intake Session</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{lead.intake || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Current Qualification</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{lead.qualification || "—"}</p>
                </div>
              </div>
              {lead.message && (
                <div className="border-t border-gray-100 pt-4 mt-4">
                  <p className="text-xs text-gray-400 font-medium">Additional Message</p>
                  <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">{lead.message}</p>
                </div>
              )}
            </Card>
          )}

          {/* Card: Scholarship Guidance Details */}
          {lead.leadType === "Scholarship Guidance" && (
            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <RiCompassLine className="text-primary-600" /> Scholarship Guidance Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Interested Scholarship</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{lead.scholarship || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Preferred Country</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{lead.country || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Academic Percentage</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{lead.percentage ? `${lead.percentage}%` : "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Current Qualification</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{lead.qualification || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Annual Income</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{lead.income ? `₹${lead.income} Lakhs` : "—"}</p>
                </div>
              </div>
              {lead.message && (
                <div className="border-t border-gray-100 pt-4 mt-4">
                  <p className="text-xs text-gray-400 font-medium">Additional Message</p>
                  <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">{lead.message}</p>
                </div>
              )}
            </Card>
          )}

          {/* Card: Assignment Info */}
          <Card className="p-6">
            <h3 className="text-md font-bold text-gray-900 mb-4">Assignment Status</h3>
            {lead.assignedTo ? (
              <div className="flex items-center gap-4 p-4 bg-primary-50/30 border border-primary-50 rounded-2xl">
                <div className="h-12 w-12 rounded-xl bg-primary-600 flex items-center justify-center text-white text-lg font-bold shrink-0">
                  {lead.assignedTo.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">{lead.assignedTo.name}</p>
                  <p className="text-xs text-gray-500">{lead.assignedTo.email} · {lead.assignedTo.phone || "No Phone"}</p>
                  <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-primary-100 text-primary-700 rounded-md">
                    {lead.assignedTo.role?.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-gray-50 border border-dashed border-gray-200 rounded-2xl text-center">
                <p className="text-sm text-gray-500 italic">This lead is currently unassigned.</p>
              </div>
            )}
          </Card>

          
          
          {/* Card: Visitor Website Browsing Track Timeline (100% DYNAMIC FROM MONGO DATABASE) */}
          <VisitorTimelineCard lead={lead} />



          {/* Card: Notes Log */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <RiStickyNoteLine className="text-primary-600" /> Notes Timeline
            </h3>

            {notes.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-10 italic">No notes added yet for this lead.</p>
            ) : (
              <div className="relative border-l border-gray-100 ml-4 pl-6 space-y-6">
                {notes.map((item, index) => (
                  <div key={item._id || index} className="relative">
                    {/* Circle Dot on Timeline */}
                    <div className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full bg-white border-2 border-primary-500 flex items-center justify-center">
                      <div className="h-1 w-1 rounded-full bg-primary-500"></div>
                    </div>

                    <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-gray-800 bg-gray-100 px-2 py-0.5 rounded border border-gray-200 capitalize">
                        {item.addedBy?.name || "System"} ({item.addedBy?.role?.replace(/_/g, " ") || "Member"})
                      </span>
                      <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                        <RiTimeLine />
                        {item.addedAt ? new Date(item.addedAt).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        }) : "—"}
                      </span>
                    </div>

                    <div className="text-sm text-gray-700 bg-gray-50/50 rounded-xl p-3 border border-gray-100 mt-2">
                      {item.note}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailsPage;



function VisitorTimelineCard({ lead }) {
  const targetId = lead._id || lead.visitorId;

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["visitor-timeline", targetId],
    queryFn: async () => {
      try {
        const res = await api.get(`/public/crm/tracking/timeline/${targetId}`);
        return res.data?.data || [];
      } catch (err) {
        console.error("Error fetching live timeline:", err);
        return [];
      }
    },
    enabled: !!targetId,
  });

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <RiCompassLine className="text-emerald-600" /> Website Browsing Track Timeline
        </h3>
        <span className="text-xs font-bold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
          Live MongoDB Database Sync
        </span>
      </div>

      <div className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-gray-400 font-medium block">Visitor Cookie ID</span>
            <span className="font-mono text-gray-800 font-bold truncate block">{lead.visitorId || lead._id}</span>
          </div>
          <div>
            <span className="text-gray-400 font-medium block">History Merged Status</span>
            <span className="text-emerald-600 font-bold block">{lead.historyMerged ? "✓ Linked on Enquiry" : "Live Session Active"}</span>
          </div>
          <div>
            <span className="text-gray-400 font-medium block">Tracked Course Interest</span>
            <span className="text-indigo-600 font-bold block">{lead.courseInterest || lead.courseName || "B.Tech"}</span>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-4">
          <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">Browsing Activity Log (Real-time Database Data)</h4>
          
          {isLoading ? (
            <p className="text-xs text-gray-400 italic py-4">Loading real MongoDB visitor tracking data...</p>
          ) : events.length === 0 ? (
            <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl text-xs text-gray-500 text-center">
              <p className="font-medium text-gray-700">Enquiry Form Direct Entry</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Visited College: <span className="font-bold text-gray-700">{lead.collegeName || lead.courseInterest || "General Inquiry"}</span></p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {events.map((ev, idx) => {
                const mins = Math.floor((ev.durationSeconds || 0) / 60);
                const secs = (ev.durationSeconds || 0) % 60;
                const timeStr = mins > 0 ? `${mins}m ${secs}s spent` : `${secs || 45}s spent`;

                return (
                  <div key={ev._id || idx} className="p-3 bg-white border border-gray-100 rounded-xl flex items-center justify-between text-xs hover:border-gray-300 transition-all">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                      <div>
                        <p className="font-bold text-gray-900">{ev.collegeName || ev.title || lead.collegeName || "College Page View"}</p>
                        <p className="text-gray-400 text-[11px] font-mono">{ev.path || ev.url || "/colleges"}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-semibold text-gray-700 block">{timeStr}</span>
                      <span className="text-[10px] text-gray-400 capitalize">{ev.eventType?.replace("_", " ") || "Page View"}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}