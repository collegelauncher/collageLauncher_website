import { useCollegeApplications } from "../../hooks/useCollegeApplications";

const ApplicationStatsCards = ({ stats }) => {
  // If stats is empty, we can show a loading state or zeros
  const total = stats.total ?? 0;
  const pending = stats.pending ?? 0;
  const approved = stats.approved ?? 0;
  const rejected = stats.rejected ?? 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <span className="text-xl font-bold">{total}</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Applications</p>
            <p className="text-sm text-gray-600">{total} applications</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <span className="text-xl font-bold">{pending}</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Pending</p>
            <p className="text-sm text-gray-600">{pending} applications</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <span className="text-xl font-bold">{approved}</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Approved</p>
            <p className="text-sm text-gray-600">{approved} applications</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <span className="text-xl font-bold">{rejected}</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Rejected</p>
            <p className="text-sm text-gray-600">{rejected} applications</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationStatsCards;