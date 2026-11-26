"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { 
  useApplicationById, 
  useUpdateApplicationStatus, 
  useAssignCounselorToApplication, 
  useApplicationDocuments, 
  useUpdateDocumentStatus 
} from "../hooks/useApplication";
import { useCounselors } from "@/feature/counselor/hooks/useCounselor";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import {
  RiArrowLeftLine,
  RiBuilding4Line,
  RiBookOpenLine,
  RiUserLine,
  RiMailLine,
  RiPhoneLine,
  RiFileList3Line,
  RiCheckLine,
  RiCloseLine,
  RiCoinsLine,
  RiCalendarLine,
  RiTimeLine,
  RiUserFollowLine,
  RiExternalLinkLine,
  RiFolderOpenLine,
  RiShieldCheckLine,
} from "react-icons/ri";

const DOCUMENT_TYPE_LABELS = {
  marksheet_10: "Class X (10th) Marksheet",
  marksheet_12: "Class XII (12th) Marksheet",
  graduation: "Graduation Certificate",
  id_proof: "Government ID Proof",
  photo: "Passport Photo",
  income_certificate: "Income Certificate",
  caste_certificate: "Caste Certificate",
  migration: "Migration Certificate",
  other: "Other Document",
};

const ApplicationDetailsPage = ({ params: paramsPromise }) => {
  const params = React.use(paramsPromise);
  const { id } = params;
  const router = useRouter();

  // API Queries
  const { data: application, isLoading, isError } = useApplicationById(id);
  const { data: documents, isLoading: isDocsLoading } = useApplicationDocuments(id);
  const { data: counselorsData } = useCounselors({ limit: 100 });
  const counselors = counselorsData?.data || [];

  // API Mutations
  const updateStatusMutation = useUpdateApplicationStatus();
  const assignCounselorMutation = useAssignCounselorToApplication();
  const updateDocStatusMutation = useUpdateDocumentStatus(id);

  // Local States
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedCounselor, setSelectedCounselor] = useState("");
  const [rejectingDocId, setRejectingDocId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Sync initial fields
  useEffect(() => {
    if (application) {
      setSelectedStatus(application.status || "");
      setSelectedCounselor(
        application.assignedCounselor?._id ||
        (typeof application.assignedCounselor === "string" ? application.assignedCounselor : "") ||
        application.assignedCounselorId ||
        ""
      );
    }
  }, [application]);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          <p className="text-gray-500 font-medium text-sm">Loading application workspace...</p>
        </div>
      </div>
    );
  }

  if (isError || !application) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-rose-600 mb-2">Application not found</h2>
          <p className="text-gray-500 text-sm mb-4">Could not retrieve application workspace.</p>
          <Button variant="outline" onClick={() => router.back()} className="mt-4">
            Back to List
          </Button>
        </div>
      </div>
    );
  }

  const student = application.studentId || {};
  const college = application.collegeId || {};
  const statusHistory = application.statusHistory || [];

  // Action handlers
  const handleUpdateStatus = async () => {
    try {
      await updateStatusMutation.mutateAsync({
        id: application._id,
        data: { status: selectedStatus }
      });
      toast.success("Application status updated successfully!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status.");
    }
  };

  const handleAssignCounselor = async () => {
    try {
      await assignCounselorMutation.mutateAsync({
        id: application._id,
        counselorId: selectedCounselor
      });
      toast.success("Counselor assigned successfully!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to assign counselor.");
    }
  };

  const handleVerifyDoc = async (docId) => {
    try {
      await updateDocStatusMutation.mutateAsync({
        id: docId,
        data: { status: "verified" }
      });
      toast.success("Document marked as verified!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to verify document.");
    }
  };

  const handleRejectDocSubmit = async (docId) => {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason.");
      return;
    }
    try {
      await updateDocStatusMutation.mutateAsync({
        id: docId,
        data: { status: "rejected", reason: rejectionReason }
      });
      toast.success("Document marked as rejected.");
      setRejectingDocId(null);
      setRejectionReason("");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to reject document.");
    }
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header Area */}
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
              Application Workspace
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-0.5">
              Review and verify candidate admission request.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <StatusBadge status={application.status} />
        </div>
      </div>

      {/* Grid Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left main content columns */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* College and Course Selection */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-950 mb-5 flex items-center gap-2 border-b border-gray-50 pb-3">
              <RiBuilding4Line className="text-primary-600 text-xl" /> Selected College & Course
            </h3>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              {college.logo ? (
                <div className="h-16 w-16 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shrink-0">
                  <img src={college.logo} alt={college.name} className="h-full w-full object-contain" />
                </div>
              ) : (
                <div className="h-16 w-16 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 shrink-0">
                  <RiBuilding4Line className="text-3xl" />
                </div>
              )}
              <div className="space-y-1">
                <h4 className="text-lg font-bold text-gray-900 leading-tight">{college.name}</h4>
                <p className="text-sm text-gray-500 font-medium">
                  {college.location?.city ? `${college.location.city}, ${college.location.state}` : "Location not specified"}
                </p>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-primary-50 border border-primary-100 text-primary-700 text-xs font-bold mt-2">
                  <RiBookOpenLine />
                  {application.course}
                </div>
              </div>
            </div>
          </Card>

          {/* Submitted Documents (Verification Panel) */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-950 mb-5 flex items-center gap-2 border-b border-gray-50 pb-3">
              <RiFolderOpenLine className="text-primary-600 text-xl" /> Submitted Documents Verification
            </h3>

            {isDocsLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
              </div>
            ) : !documents || documents.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <RiFileList3Line className="mx-auto text-4xl mb-2" />
                <p className="text-sm font-semibold">No verification documents uploaded yet.</p>
                <p className="text-xs text-gray-400 mt-1">Uploaded documents by the student will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {documents.map((doc) => (
                  <div 
                    key={doc.documentId} 
                    className="border border-gray-200 rounded-xl p-4 bg-white hover:shadow-sm transition-all space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-gray-50 flex items-center justify-center border border-gray-100 shrink-0">
                          <RiFileList3Line className="text-xl text-gray-500" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">
                            {DOCUMENT_TYPE_LABELS[doc.documentType] || doc.documentType || "Verification Document"}
                          </h4>
                          <p className="text-[11px] text-gray-400 font-medium">
                            Name: {doc.documentName || "document.file"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Status Badge */}
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                          doc.status === "verified"
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                            : doc.status === "rejected"
                            ? "bg-rose-50 text-rose-600 border-rose-100"
                            : "bg-amber-50 text-amber-600 border-amber-100"
                        }`}>
                          {doc.status || "pending"}
                        </span>
                        
                        <a 
                          href={doc.documentUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg border border-gray-200 transition-all text-sm flex items-center gap-1"
                        >
                          <RiExternalLinkLine /> View Document
                        </a>
                      </div>
                    </div>

                    {doc.rejectionReason && (
                      <div className="text-xs bg-rose-50 text-rose-700 border border-rose-100 rounded-lg p-2.5 font-medium">
                        <strong>Rejection Reason:</strong> {doc.rejectionReason}
                      </div>
                    )}

                    {/* Verification Actions */}
                    {doc.status !== "verified" && rejectingDocId !== doc.documentId && (
                      <div className="flex items-center gap-2 pt-2 border-t border-gray-50">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex items-center gap-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50/50"
                          onClick={() => handleVerifyDoc(doc.documentId)}
                          loading={updateDocStatusMutation.isPending}
                        >
                          <RiCheckLine /> Verify Document
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex items-center gap-1 border-rose-200 text-rose-700 hover:bg-rose-50/50"
                          onClick={() => {
                            setRejectingDocId(doc.documentId);
                            setRejectionReason("");
                          }}
                        >
                          <RiCloseLine /> Reject Document
                        </Button>
                      </div>
                    )}

                    {/* Inline rejection reason box */}
                    {rejectingDocId === doc.documentId && (
                      <div className="pt-3 border-t border-gray-100 space-y-2.5">
                        <label className="block text-xs font-bold text-gray-700">Rejection Reason Required</label>
                        <input 
                          type="text" 
                          placeholder="Specify why this document is rejected..."
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all font-medium"
                        />
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs"
                            onClick={() => handleRejectDocSubmit(doc.documentId)}
                            loading={updateDocStatusMutation.isPending}
                          >
                            Submit Rejection
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-xs rounded-lg"
                            onClick={() => setRejectingDocId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right sidebar column */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Candidate Profile Details */}
          <Card className="p-6">
            <h3 className="text-md font-bold text-gray-950 mb-4 flex items-center gap-2 border-b border-gray-50 pb-2">
              <RiUserLine className="text-primary-600" /> Student Profile
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-primary-500 to-indigo-600 flex items-center justify-center text-white text-lg font-black shrink-0 shadow-md shadow-primary-100">
                  {(student.name || "S").charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 leading-snug">{student.name || "N/A"}</h4>
                  <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">ID: {student._id || "—"}</p>
                </div>
              </div>

              <div className="w-full border-t border-gray-100 my-2"></div>

              <div className="space-y-3 text-xs font-semibold text-gray-600">
                <div className="flex items-center gap-2">
                  <RiMailLine className="text-gray-400 text-sm shrink-0" />
                  <span className="text-gray-700 truncate">{student.email || "—"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <RiPhoneLine className="text-gray-400 text-sm shrink-0" />
                  <span className="text-gray-700">{student.phone || "—"}</span>
                </div>
              </div>

              {student._id && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-2 text-xs font-bold rounded-lg border-gray-200"
                  onClick={() => router.push(`/dashboard/students/${student._id}`)}
                >
                  View Full Student Profile
                </Button>
              )}
            </div>
          </Card>

          {/* Payment Status Summary */}
          <Card className="p-6">
            <h3 className="text-md font-bold text-gray-950 mb-4 flex items-center gap-2 border-b border-gray-50 pb-2">
              <RiCoinsLine className="text-primary-600" /> Payment Summary
            </h3>
            <div className="space-y-3.5">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-semibold">Status</span>
                <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                  application.paymentStatus === "paid"
                    ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                    : "bg-amber-50 text-amber-600 border-amber-100"
                }`}>
                  {application.paymentStatus || "pending"}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-semibold">Application Fee</span>
                <span className="text-gray-900 font-bold">
                  ₹{(application.applicationFee || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </Card>

          {/* Counselor Assignment Control */}
          <Card className="p-6">
            <h3 className="text-md font-bold text-gray-950 mb-4 flex items-center gap-2 border-b border-gray-50 pb-2">
              <RiUserFollowLine className="text-primary-600" /> Counselor Assignment
            </h3>
            <div className="space-y-3">
              <label className="text-xs text-gray-400 font-medium">Assign a counselor to manage this file</label>
              <select
                value={selectedCounselor}
                onChange={(e) => setSelectedCounselor(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              >
                <option value="">Unassigned / Remove</option>
                {counselors.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.userId?.name || c.name} ({c.specialization || "General"})
                  </option>
                ))}
              </select>
              <Button
                size="sm"
                className="w-full rounded-xl text-xs"
                onClick={handleAssignCounselor}
                loading={assignCounselorMutation.isPending}
              >
                Save Assignment
              </Button>
            </div>
          </Card>

          {/* Application Admission Status control */}
          <Card className="p-6">
            <h3 className="text-md font-bold text-gray-950 mb-4 flex items-center gap-2 border-b border-gray-50 pb-2">
              <RiShieldCheckLine className="text-primary-600" /> Admission Status Control
            </h3>
            <div className="space-y-3">
              <label className="text-xs text-gray-400 font-medium">Update current student progress state</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              >
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="admitted">Admitted</option>
                <option value="enrolled">Enrolled</option>
                <option value="completed">Completed</option>
                <option value="withdrawn">Withdrawn</option>
              </select>
              <Button
                size="sm"
                className="w-full rounded-xl text-xs shadow-md shadow-primary-200/50"
                onClick={handleUpdateStatus}
                loading={updateStatusMutation.isPending}
              >
                Update Admission Status
              </Button>
            </div>
          </Card>

          {/* Status timeline logs */}
          <Card className="p-6">
            <h3 className="text-md font-bold text-gray-950 mb-5 flex items-center gap-2 border-b border-gray-50 pb-2">
              <RiTimeLine className="text-primary-600" /> Status History Timeline
            </h3>

            {statusHistory.length === 0 ? (
              <p className="text-xs text-gray-400 font-semibold text-center py-4">
                No history entries yet. Status changes will be logged here.
              </p>
            ) : (
              <div className="relative border-l border-gray-100 ml-2.5 pl-4 space-y-4">
                {statusHistory.map((history, idx) => (
                  <div key={history._id || idx} className="relative text-xs">
                    {/* Circle Dot */}
                    <div className="absolute -left-[23px] top-1 h-2.5 w-2.5 rounded-full bg-white border border-primary-500 flex items-center justify-center">
                      <div className="h-1 w-1 rounded-full bg-primary-500"></div>
                    </div>

                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="font-bold text-gray-800 capitalize">{history.status}</span>
                      <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                        <RiCalendarLine />
                        {new Date(history.updatedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short"
                        })}
                      </span>
                    </div>

                    {history.updatedBy && (
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">
                        Updated By Admin
                      </p>
                    )}

                    {history.remarks && (
                      <p className="text-[11px] text-gray-600 font-medium italic">
                        "{history.remarks}"
                      </p>
                    )}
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

export default ApplicationDetailsPage;
