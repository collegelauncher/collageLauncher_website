import { useCollegeLeads } from "../../hooks/useCollegeLeads";

const LeadStatsCards = ({ stats }) => {
  // If stats is empty, we can show a loading state or zeros
  const total = stats.total ?? 0;
  const newLeads = stats.new ?? 0;
  const converted = stats.converted ?? 0;
  const lost = stats.lost ?? 0;
  const conversionRate = stats.conversionRate ?? 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <span className="text-xl font-bold">{total}</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Leads</p>
            <p className="text-sm text-gray-600">{total} leads</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <span className="text-xl font-bold">{newLeads}</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">New Leads</p>
            <p className="text-sm text-gray-600">{newLeads} leads</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <span className="text-xl font-bold">{converted}</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Converted</p>
            <p className="text-sm text-gray-600">{converted} leads</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <span className="text-xl font-bold">{lost}</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Lost Leads</p>
            <p className="text-sm text-gray-600">{lost} leads</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <span className="text-xl font-bold">{conversionRate}%</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Conversion Rate</p>
            <p className="text-sm text-gray-600">{conversionRate}%</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadStatsCards;