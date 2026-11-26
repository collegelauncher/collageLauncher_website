"use client";

import { useApplicationStats, useApplications } from "../../hooks/useCollegeApplications";
import ApplicationStatsCards from "./ApplicationStatsCards";
import ApplicationsTable from "./ApplicationsTable";
import { ApplicationDecisionModal } from "./ApplicationDecisionModal";
import ApplicationDetailsDrawer from "./ApplicationDetailsDrawer";
import { useState } from "react";

const CollegeApplicationsPage = () => {
  const { data: stats = {}, isLoading: isStatsLoading } = useApplicationStats();
  const { data: applications = [], isLoading: isAppsLoading, refetch } = useApplications();
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const handleDecisionUpdate = async (applicationId, decisionData) => {
    setShowDecisionModal(false);
    setSelectedApplication(null);
    await refetch();
  };

  const applicationsList = Array.isArray(applications) ? applications : (applications?.data || []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">
          College Applications
        </h1>
        <div className="flex items-center gap-4">
          {/* Placeholder for any buttons like "Add Application" if needed */}
        </div>
      </div>

      {/* Application Stats */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Application Statistics</h2>
        <ApplicationStatsCards stats={stats} />
      </div>

      {/* Applications Table */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Applications List</h2>
        <ApplicationsTable 
          applications={applicationsList}
          onViewDetails={(app) => {
            setSelectedApplication(app);
            setShowDecisionModal(false);
          }}
          onUpdateDecision={(appId) => {
            const app = applicationsList.find(a => (a.id === appId || a._id === appId));
            setSelectedApplication(app);
            setShowDecisionModal(true);
          }}
        />
      </div>

      {/* Details Drawer */}
      {!showDecisionModal && selectedApplication && (
        <ApplicationDetailsDrawer
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
          onOpenDecision={() => setShowDecisionModal(true)}
        />
      )}

      {/* Decision Modal */}
      {showDecisionModal && selectedApplication && (
        <ApplicationDecisionModal
          application={selectedApplication}
          onClose={() => {
            setShowDecisionModal(false);
            setSelectedApplication(null);
          }}
          onDecisionUpdate={handleDecisionUpdate}
        />
      )}
    </div>
  );
};

export default CollegeApplicationsPage;