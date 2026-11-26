"use client";

import { useLeadStats, useLeads } from "../../hooks/useCollegeLeads";
import LeadStatsCards from "./LeadStatsCards";
import LeadsTable from "./LeadsTable";
import LeadFilters from "./LeadFilters";
import { SearchInput } from "../shared/SearchInput";
import LeadsAnalyticsChart from "./LeadsAnalyticsChart";

const CollegeLeadsPage = () => {
  const { data: stats = {}, isLoading: isStatsLoading } = useLeadStats();
  const { data: leads = [], isLoading: isLeadsLoading, refetch } = useLeads();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">
          College Leads
        </h1>
        <div className="flex items-center gap-4">
          {/* Placeholder for any buttons like "Add Lead" if needed */}
        </div>
      </div>

      {/* Lead Statistics */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Lead Statistics</h2>
        <LeadStatsCards stats={stats} />
      </div>

      {/* Leads Analytics Chart */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Leads Analytics</h2>
        <LeadsAnalyticsChart leads={leads} />
      </div>

      {/* Leads List */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Leads List</h2>
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex-1 lg:w-auto">
              <SearchInput 
                placeholder="Search leads by name, email, or source..." 
                className="w-full"
              />
            </div>
            <div className="flex-1 lg:w-auto flex justify-end lg:justify-start">
              <LeadFilters />
            </div>
          </div>

          <LeadsTable 
            leads={leads}
            onRefresh={refetch}
          />
        </div>
      </div>
    </div>
  );
};

export default CollegeLeadsPage;