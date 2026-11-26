"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useCounselorStudents,
  useCounselorStudent,
  useStudentNotes,
  useAddStudentNote,
  useCounselorColleges,
  useRecommendColleges,
} from "../hooks/useCounselor";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Modal from "@/shared/components/common/Model";
import Input from "@/shared/components/ui/Input";
import { formatDate } from "@/utils/helpers";
import { RiUserLine, RiLoader4Line, RiArrowLeftLine, RiBuilding2Line, RiStickyNoteLine } from "react-icons/ri";

// ─── Student Detail View ──────────────────────────────────────────────────────
function StudentDetail({ studentId, onBack }) {
  const { data: studentData, isLoading, isError } = useCounselorStudent(studentId);
  const { data: notesData, isError: notesError } = useStudentNotes(studentId);
  const addNote = useAddStudentNote(studentId);
  const recommendColleges = useRecommendColleges(studentId);

  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showRecommendModal, setShowRecommendModal] = useState(false);
  const [selectedColleges, setSelectedColleges] = useState([]);

  const { params: collegeParams } = useTableParams();
  const { data: collegesData } = useCounselorColleges({ page: 1, limit: 20 });

  const {
    register: registerNote,
    handleSubmit: handleNoteSubmit,
    reset: resetNote,
    formState: { errors: noteErrors },
  } = useForm();

  const onAddNote = (values) => {
    addNote.mutate(values, {
      onSuccess: () => {
        resetNote();
        setShowNoteModal(false);
      },
    });
  };

  const onRecommend = () => {
    if (!selectedColleges.length) return;
    recommendColleges.mutate(
      { collegeIds: selectedColleges },
      { onSuccess: () => setShowRecommendModal(false) }
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-red-500 font-medium">Failed to load student details. Please try again.</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
        >
          Back to Students
        </button>
      </div>
    );
  }

  const { student, applications = [], tickets = [], applicationSummary } = studentData?.data || {};
  const u = student?.userId || {};

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
      >
        <RiArrowLeftLine />
        Back to Students
      </button>

      {/* Student Header */}
      <Card className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
          {u.avatar ? (
            <img src={u.avatar} alt={u.name} className="h-full w-full object-cover" />
          ) : (
            <RiUserLine className="text-3xl text-gray-400" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl font-bold text-gray-900">{u.name}</h2>
            <StatusBadge status={u.kycStatus} size="sm" />
          </div>
          <p className="text-sm text-gray-500">{u.email}</p>
          <p className="text-sm text-gray-500">{u.phone}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="soft" size="sm" onClick={() => setShowNoteModal(true)}>
            <RiStickyNoteLine /> Add Note
          </Button>
          <Button size="sm" onClick={() => setShowRecommendModal(true)}>
            <RiBuilding2Line /> Recommend College
          </Button>
        </div>
      </Card>

      {/* Application Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total", value: applicationSummary?.total, color: "bg-primary-50 text-primary-700" },
          { label: "Pending", value: applicationSummary?.pending, color: "bg-amber-50 text-amber-700" },
          { label: "Approved", value: applicationSummary?.approved, color: "bg-emerald-50 text-emerald-700" },
          { label: "Rejected", value: applicationSummary?.rejected, color: "bg-red-50 text-red-700" },
        ].map((item) => (
          <div key={item.label} className={`rounded-xl p-4 ${item.color}`}>
            <p className="text-xl font-bold">{item.value ?? 0}</p>
            <p className="text-sm font-medium">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Applications */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Applications</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {applications.length === 0 ? (
              <p className="text-sm text-gray-400 px-6 py-6 text-center">No applications</p>
            ) : (
              applications.map((app) => (
                <div key={app._id} className="px-6 py-4 flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 overflow-hidden">
                    {app.collegeId?.logo ? (
                      <img src={app.collegeId.logo} alt="" className="h-full w-full object-contain" />
                    ) : (
                      <RiBuilding2Line className="text-gray-400 text-sm" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{app.collegeId?.name}</p>
                    <p className="text-xs text-gray-400">{app.course} · {formatDate(app.createdAt)}</p>
                  </div>
                  <StatusBadge status={app.status} size="sm" />
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Notes */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Notes</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {!notesData?.length ? (
              <p className="text-sm text-gray-400 px-6 py-6 text-center">No notes added</p>
            ) : (
              notesData.map((note) => (
                <div key={note._id} className="px-6 py-4">
                  <p className="text-sm text-gray-700">{note.text}</p>
                  <p className="text-xs text-gray-400 mt-1">{formatDate(note.addedAt)}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Add Note Modal */}
      <Modal isOpen={showNoteModal} onClose={() => setShowNoteModal(false)} title="Add Note">
        <form onSubmit={handleNoteSubmit(onAddNote)} className="space-y-4">
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Note</label>
            <textarea
              rows={4}
              placeholder="Write your note..."
              className="w-full rounded-xl border border-gray-200 bg-white p-4 text-sm outline-none transition-all hover:border-gray-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 resize-none"
              {...registerNote("note", { required: "Note is required" })}
            />
            {noteErrors.note && (
              <p className="text-sm text-red-500">{noteErrors.note.message}</p>
            )}
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" type="button" onClick={() => setShowNoteModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={addNote.isPending}>
              Add Note
            </Button>
          </div>
        </form>
      </Modal>

      {/* Recommend Colleges Modal */}
      <Modal isOpen={showRecommendModal} onClose={() => setShowRecommendModal(false)} title="Recommend Colleges" size="lg">
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Select colleges to recommend to this student</p>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {collegesData?.data?.map((college) => (
              <label
                key={college._id}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary-600"
                  checked={selectedColleges.includes(college._id)}
                  onChange={(e) => {
                    setSelectedColleges((prev) =>
                      e.target.checked
                        ? [...prev, college._id]
                        : prev.filter((id) => id !== college._id)
                    );
                  }}
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">{college.name}</p>
                  <p className="text-xs text-gray-400">{college.location?.city}, {college.location?.state}</p>
                </div>
              </label>
            ))}
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowRecommendModal(false)}>
              Cancel
            </Button>
            <Button
              loading={recommendColleges.isPending}
              disabled={!selectedColleges.length}
              onClick={onRecommend}
            >
              Recommend ({selectedColleges.length})
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ─── Students List ────────────────────────────────────────────────────────────
export default function StudentsPage() {
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const { params, queryParams, handleSearch, handleFilter, handlePageChange } = useTableParams();
  const { data: studentListResponse, isLoading } = useCounselorStudents(queryParams);
  const studentListData = studentListResponse?.data || {};

  if (selectedStudentId) {
    return <StudentDetail studentId={selectedStudentId} onBack={() => setSelectedStudentId(null)} />;
  }

  const columns = [
    {
      key: "name",
      label: "Student",
      render: (row) => {
        const u = row.userId || {};
        return (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
              {u.avatar ? (
                <img src={u.avatar} alt={u.name} className="h-full w-full object-cover" />
              ) : (
                <RiUserLine className="text-gray-400 text-sm" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{u.name}</p>
              <p className="text-xs text-gray-400">{u.email}</p>
            </div>
          </div>
        );
      },
    },
    { key: "phone", label: "Phone", render: (row) => <span className="text-sm text-gray-600">{row.userId?.phone || "—"}</span> },
    {
      key: "kycStatus",
      label: "KYC Status",
      render: (row) => <StatusBadge status={row.userId?.kycStatus} size="sm" />,
    },
    {
      key: "applicationCount",
      label: "Applications",
      render: (row) => (
        <span className="text-sm font-medium text-gray-700">
          {row.applicationCount ?? 0}
          <span className="text-gray-400 font-normal"> ({row.approvedCount ?? 0} approved)</span>
        </span>
      ),
    },
    { key: "createdAt", label: "Joined", render: (row) => <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Students</h1>
        <p className="text-sm text-gray-500 mt-1">Manage and view your assigned students</p>
      </div>

      {/* Summary */}
      {studentListData?.summary && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Students", value: studentListData.summary.totalStudents },
            { label: "Verified", value: studentListData.summary.verifiedStudents },
            { label: "KYC Approved", value: studentListData.summary.kycApproved },
          ].map((s) => (
            <Card key={s.label} className="text-center py-4">
              <p className="text-2xl font-bold text-gray-900">{s.value ?? 0}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </Card>
          ))}
        </div>
      )}

      <DataTable
        data={studentListData?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={studentListData?.pagination?.total || 0}
        totalPages={studentListData?.pagination?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        searchPlaceholder="Search students..."
        searchValue={params.search}
        onSearch={handleSearch}
        filters={[
          {
            key: "kycStatus",
            label: "KYC Status",
            options: [
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
            ],
          },
        ]}
        filterValues={{ kycStatus: params.kycStatus }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        onRowClick={(row) => row && setSelectedStudentId(row._id)}
        emptyMessage="No students found"
        tableId="students"
      />
    </div>
  );
}
