import LeadStatusBadge from "./LeadStatusBadge";
import { Pagination } from "../shared/Pagination";
import { SearchInput } from "../shared/SearchInput";

const LeadsTable = ({ leads, onRefresh }) => {
  // Handle case where leads might not be an array
  const leadsArray = Array.isArray(leads) ? leads : [];
  
  if (leadsArray.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No leads found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Table Header with Search and Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex-1 lg:w-auto">
          <SearchInput 
            placeholder="Search leads by name, email, or source..." 
            className="w-full"
          />
        </div>
        <div className="flex-1 lg:w-auto flex justify-end lg:justify-start">
          <button 
            onClick={onRefresh}
            className="px-4 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Leads Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Phone
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Source
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {leadsArray.map((lead) => (
              <tr key={lead.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {lead.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {lead.name || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {lead.email || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {lead.phone || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {lead.source || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <LeadStatusBadge status={lead.status || "new"} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                  <button
                    onClick={() => {
                      // View lead details - would navigate to lead detail page
                      console.log("View lead:", lead.id);
                    }}
                    className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination would go here if needed */}
      {/* <Pagination 
        currentPage={1} 
        totalPages={Math.ceil(totalCount / pageSize)} 
        onPageChange={handlePageChange} 
      /> */}
    </div>
  );
};

export default LeadsTable;