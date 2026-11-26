const LeadFilters = () => {
  return (
    <div className="flex flex-wrap gap-3">
      <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors">
        All
      </button>
      <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors">
        New
      </button>
      <button className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100 transition-colors">
        Converted
      </button>
      <button className="px-4 py-2 bg-rose-50 text-rose-600 rounded hover:bg-rose-100 transition-colors">
        Lost
      </button>
      <button className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100 transition-colors">
        Today
      </button>
      <button className="px-4 py-2 bg-gray-50 text-gray-600 rounded hover:bg-gray-100 transition-colors">
        This Week
      </button>
    </div>
  );
};

export default LeadFilters;