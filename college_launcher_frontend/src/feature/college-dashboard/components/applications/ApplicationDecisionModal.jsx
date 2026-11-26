import { useUpdateApplicationDecision } from "../../hooks/useCollegeApplications";
import { useState } from "react";

const ApplicationDecisionModal = ({ application, onClose, onDecisionUpdate }) => {
  const [status, setStatus] = useState(application?.status || "");
  const [remarks, setRemarks] = useState(application?.remarks || "");
  const [isLoading, setIsLoading] = useState(false);
  const { mutate: updateDecision, isPending } = useUpdateApplicationDecision();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!application?.id) return;
    
    setIsLoading(true);
    updateDecision(
      {
        id: application.id,
        payload: { status, remarks }
      },
      {
        onSuccess: () => {
          onDecisionUpdate && onDecisionUpdate(application.id, { status, remarks });
          onClose();
        },
        onError: (error) => {
          console.error("Failed to update decision:", error);
          setIsLoading(false);
        },
        onSettled: () => {
          setIsLoading(false);
        }
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg w-96 max-w-full mx-4 p-6">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-xl font-bold text-gray-900">Update Application Decision</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>
        
        <div className="mb-4">
          <p className="text-sm text-gray-500">Application ID: {application.id}</p>
          <p className="text-sm text-gray-500">Applicant: {application.applicantName || "N/A"}</p>
          <p className="text-sm text-gray-500">Course: {application.courseTitle || "N/A"}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Decision Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={isLoading}
            >
              <option value="">-- Select Decision --</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Remarks (Optional)</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={isLoading}
              placeholder="Enter any remarks or feedback..."
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 disabled:opacity-50"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              disabled={isLoading || !status}
            >
              {isLoading ? "Updating..." : "Update Decision"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export { ApplicationDecisionModal };