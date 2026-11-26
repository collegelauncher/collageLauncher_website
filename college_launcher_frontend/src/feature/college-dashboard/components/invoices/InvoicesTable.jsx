import InvoiceStatusBadge from "./InvoiceStatusBadge";
import InvoiceFilters from "./InvoiceFilters";
import { Pagination } from "../shared/Pagination";
import { SearchInput } from "../shared/SearchInput";

const InvoicesTable = ({ invoices, onDownloadInvoice, selectedInvoiceId }) => {
  // Handle case where invoices might not be an array
  const invoicesArray = Array.isArray(invoices) ? invoices : [];
  
  if (invoicesArray.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No invoices found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Table Header with Search and Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex-1 lg:w-auto">
          <SearchInput 
            placeholder="Search invoices by number, student name, or amount..." 
            className="w-full"
          />
        </div>
        <div className="flex-1 lg:w-auto flex justify-end lg:justify-start">
          <InvoiceFilters />
        </div>
      </div>

      {/* Invoices Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Invoice #
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Student
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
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
            {invoicesArray.map((invoice) => (
              <tr key={invoice.id} className={`hover:bg-gray-50 ${selectedInvoiceId === invoice.id ? "ring-2 ring-blue-500" : ""}`}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {invoice.invoiceNumber || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {invoice.studentName || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  ₹{invoice.amount || 0}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {invoice.date ? new Date(invoice.date).toLocaleDateString() : "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <InvoiceStatusBadge status={invoice.status || "pending"} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                  <button
                    onClick={() => onDownloadInvoice && onDownloadInvoice(invoice.id)}
                    className="px-3 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                  >
                    Download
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

export default InvoicesTable;