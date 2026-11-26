import ApplicationStatusBadge from "./ApplicationStatusBadge";
import { Pagination } from "../shared/Pagination";
import { SearchInput } from "../shared/SearchInput";

const ApplicationsTable = ({ applications, onViewDetails, onUpdateDecision }) => {
  // Handle case where applications might not be an array
  const applicationsArray = Array.isArray(applications) ? applications : [];
  
  if (applicationsArray.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No applications found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Table Header with Search and Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex-1 lg:w-auto">
          <SearchInput 
            placeholder="Search applications by applicant name, course, or ID..." 
            className="w-full"
          />
        </div>
        <div className="flex-1 lg:w-auto flex justify-end lg:justify-start">
          {/* Filter buttons would go here */}
          <div className="flex space-x-2">
            <button className="px-3 py-1 bg-blue-50 text-blue-600 text-xs rounded hover:bg-blue-100">
              All
            </button>
            <button className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs rounded hover:bg-indigo-100">
              Pending
            </button>
            <button className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs rounded hover:bg-emerald-100">
              Approved
            </button>
            <button className="px-3 py-1 bg-rose-50 text-rose-600 text-xs rounded hover:bg-rose-100">
              Rejected
            </button>
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Applicant
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Course
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Applied Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {applicationsArray.map((application) => (
              <tr key={application.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {application.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {application.applicantName || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {application.courseTitle || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {application.appliedDate ? new Date(application.appliedDate).toLocaleDateString() : "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <ApplicationStatusBadge status={application.status || "pending"} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                  <button
                    onClick={() => onViewDetails && onViewDetails(application)}
                    className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100"
                  >
                    View
                  </button>
                  <button
                    onClick={() => onUpdateDecision && onUpdateDecision(application.id)}
                    className="px-3 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                  >
                    Update Decision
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

export default ApplicationsTable;