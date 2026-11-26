"use client";

import React from "react";
import { useApplicationById } from "../../hooks/useCollegeApplications";
import { 
  RiCloseLine, 
  RiUser3Line, 
  RiMailLine, 
  RiPhoneLine, 
  RiBook3Line, 
  RiFileList3Line, 
  RiHistoryLine, 
  RiCalendarLine, 
  RiExternalLinkLine,
  RiShieldCheckLine,
  RiMoneyDollarCircleLine
} from "react-icons/ri";

const ApplicationDetailsDrawer = ({ application: briefApplication, onClose, onOpenDecision }) => {
  const appId = briefApplication?.id || briefApplication?._id;
  const { data: application, isLoading, isError } = useApplicationById(appId);

  const appDetails = application || briefApplication;
  const student = appDetails?.student || appDetails?.studentId || {};
  const studentUser = student?.userId || student || {};
  const statusHistory = appDetails?.statusHistory || [];
  const documents = appDetails?.documents || [];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <div className="absolute inset-0 overflow-hidden">
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-gray-500/75 transition-opacity" 
          onClick={onClose}
        />

        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          <div className="pointer-events-auto w-screen max-w-lg transform bg-white transition-all duration-300 shadow-2xl flex flex-col h-full border-l border-gray-100">
            
            {/* Header */}
            <div className="px-6 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-between text-white">
              <div>
                <h2 className="text-lg font-bold tracking-tight">Application Details</h2>
                <p className="text-xs text-blue-100 mt-1 font-medium">ID: {appId}</p>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-all text-white/90 hover:text-white"
              >
                <RiCloseLine className="text-2xl" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8 bg-gray-50/50">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-3">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
                  <p className="text-sm font-semibold text-gray-500">Fetching workspace details...</p>
                </div>
              ) : isError ? (
                <div className="text-center py-20">
                  <p className="text-red-500 font-bold">Failed to load detailed view.</p>
                  <p className="text-sm text-gray-500 mt-1">Please try opening it again.</p>
                </div>
              ) : (
                <>
                  {/* Summary / Stats Card */}
                  <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Course Applied</span>
                        <span className="font-bold text-gray-900 text-base flex items-center gap-1.5 mt-0.5">
                          <RiBook3Line className="text-blue-600" /> {appDetails?.course || appDetails?.courseTitle || "N/A"}
                        </span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                        appDetails?.status === "approved"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                          : appDetails?.status === "rejected"
                          ? "bg-rose-50 text-rose-600 border-rose-200"
                          : appDetails?.status === "pending"
                          ? "bg-amber-50 text-amber-600 border-amber-200"
                          : "bg-blue-50 text-blue-600 border-blue-200"
                      }`}>
                        {appDetails?.status || "pending"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-50 text-sm">
                      <div>
                        <span className="text-xs text-gray-400 font-semibold">Application Fee</span>
                        <p className="font-bold text-gray-900 mt-0.5 flex items-center gap-1">
                          <RiMoneyDollarCircleLine className="text-gray-500 text-base" />
                          ₹{appDetails?.applicationFee?.toLocaleString() || "0"}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-400 font-semibold">Payment Status</span>
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mt-1 ${
                          appDetails?.paymentStatus === "paid" 
                            ? "bg-emerald-100 text-emerald-800" 
                            : "bg-amber-100 text-amber-800"
                        }`}>
                          {appDetails?.paymentStatus || "pending"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Student Profile Info */}
                  <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-2">
                      <RiUser3Line className="text-blue-600 text-lg" /> Student Information
                    </h3>
                    <div className="flex items-center gap-3.5">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black shadow">
                        {(studentUser.name || "S").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 leading-tight">{studentUser.name || "N/A"}</h4>
                        <p className="text-xs text-gray-500 mt-0.5 font-medium">{studentUser.email || "N/A"}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-50 text-xs font-semibold">
                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Phone</span>
                        <span className="text-gray-800 flex items-center gap-1">
                          <RiPhoneLine className="text-gray-400" /> {studentUser.phone || "—"}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Verification</span>
                        <span className="text-gray-800 flex items-center gap-1">
                          <RiShieldCheckLine className="text-gray-400" /> {studentUser.isVerified ? "Verified" : "Pending"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Academic Details */}
                  {student?.academicDetails && (
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
                      <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-2">
                        <RiFileList3Line className="text-blue-600 text-lg" /> Academic Qualifications
                      </h3>
                      <div className="space-y-3.5 text-xs">
                        {student.academicDetails.tenthPercent && (
                          <div className="flex justify-between items-center">
                            <span className="text-gray-500 font-semibold">Class 10th (Secondary)</span>
                            <span className="font-bold text-gray-900 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded">
                              {student.academicDetails.tenthPercent}%
                            </span>
                          </div>
                        )}
                        {student.academicDetails.twelfthPercent && (
                          <div className="flex justify-between items-center">
                            <span className="text-gray-500 font-semibold">Class 12th (Senior Sec)</span>
                            <span className="font-bold text-gray-900 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded">
                              {student.academicDetails.twelfthPercent}% ({student.academicDetails.twelfthStream || "N/A"})
                            </span>
                          </div>
                        )}
                        {student.academicDetails.graduationCGPA && (
                          <div className="flex justify-between items-center">
                            <span className="text-gray-500 font-semibold">Graduation Performance</span>
                            <span className="font-bold text-gray-900 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded">
                              {student.academicDetails.graduationCGPA} CGPA
                            </span>
                          </div>
                        )}
                        {student.academicDetails.entranceExamScore && (
                          <div className="flex justify-between items-center">
                            <span className="text-gray-500 font-semibold">Entrance Score</span>
                            <span className="font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded">
                              {student.academicDetails.entranceExamScore} ({student.academicDetails.entranceExamName || "N/A"})
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Documents Verification List */}
                  <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-2">
                      <RiFileList3Line className="text-blue-600 text-lg" /> Documents Submitted
                    </h3>
                    {documents.length === 0 ? (
                      <p className="text-xs text-gray-400 font-semibold text-center py-4">No documents submitted yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {documents.map((doc, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 border border-gray-100 bg-gray-50/50 rounded-lg hover:bg-gray-50 transition-all">
                            <div>
                              <p className="text-xs font-bold text-gray-900 capitalize">{doc.type?.replace("_", " ") || "Verification File"}</p>
                              <span className="text-[10px] text-gray-400 block mt-0.5">
                                {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : ""}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider border ${
                                doc.status === "verified"
                                  ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                  : doc.status === "rejected"
                                  ? "bg-rose-50 text-rose-600 border-rose-100"
                                  : "bg-amber-50 text-amber-600 border-amber-100"
                              }`}>
                                {doc.status || "pending"}
                              </span>
                              {doc.url && (
                                <a 
                                  href={doc.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="p-1 bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 hover:text-gray-900 rounded transition-all"
                                  title="Open Document"
                                >
                                  <RiExternalLinkLine className="text-sm" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Status Timeline History */}
                  <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-2">
                      <RiHistoryLine className="text-blue-600 text-lg" /> Status History
                    </h3>
                    {statusHistory.length === 0 ? (
                      <p className="text-xs text-gray-400 font-semibold text-center py-4">No history entries logged.</p>
                    ) : (
                      <div className="relative border-l border-gray-100 ml-2.5 pl-4 space-y-4">
                        {statusHistory.map((history, idx) => (
                          <div key={history._id || idx} className="relative text-xs">
                            <div className="absolute -left-[21px] top-0.5 h-2 w-2 rounded-full bg-white border border-blue-500 flex items-center justify-center">
                              <div className="h-1 w-1 rounded-full bg-blue-500"></div>
                            </div>
                            <div className="flex items-center justify-between font-bold text-gray-800">
                              <span className="capitalize">{history.status}</span>
                              <span className="text-[10px] text-gray-400 flex items-center gap-0.5 font-medium">
                                <RiCalendarLine />
                                {new Date(history.updatedAt || history.date).toLocaleDateString()}
                              </span>
                            </div>
                            {history.remarks && (
                              <p className="text-[11px] text-gray-500 italic mt-0.5">&ldquo;{history.remarks}&rdquo;</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 border-t border-gray-100 bg-white flex items-center justify-end gap-3.5 shadow-md">
              <button 
                onClick={onClose}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-bold rounded-lg transition-colors"
              >
                Close
              </button>
              <button 
                onClick={onOpenDecision}
                disabled={isLoading}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-colors shadow-sm disabled:opacity-50"
              >
                Update Decision
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetailsDrawer;
