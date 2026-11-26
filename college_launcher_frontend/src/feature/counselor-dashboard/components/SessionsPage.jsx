"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useCounselorSessions,
  useScheduleSession,
  useUpdateSessionStatus,
  useCancelSession,
  useCounselorStudents,
} from "../hooks/useCounselor";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import Modal from "@/shared/components/common/Model";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import { formatDate } from "@/utils/helpers";
import { RiCalendarLine, RiAddLine } from "react-icons/ri";

const SESSION_STATUS = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

export default function SessionsPage() {
  const { params, queryParams, handleFilter, handlePageChange } = useTableParams();
  const { data: sessionListResponse, isLoading } = useCounselorSessions(queryParams);
  const sessionListData = sessionListResponse?.data || {};
  const scheduleSession = useScheduleSession();
  const updateStatus = useUpdateSessionStatus();
  const cancelSession = useCancelSession();

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(null);
  const { data: studentsListResponse } = useCounselorStudents({ page: 1, limit: 50 });
  const studentsData = studentsListResponse?.data || {};

  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const { register: regStatus, handleSubmit: submitStatus } = useForm();

  const onSchedule = (values) => {
    scheduleSession.mutate(values, { onSuccess: () => { reset(); setShowScheduleModal(false); } });
  };

  const onStatusUpdate = (values) => {
    updateStatus.mutate(
      { id: showStatusModal._id, ...values },
      { onSuccess: () => setShowStatusModal(null) }
    );
  };

  const columns = [
    {
      key: "subject",
      label: "Session",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
            <RiCalendarLine className="text-primary-500 text-sm" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{row.subject || "Session"}</p>
            <p className="text-xs text-gray-400">{row.category} · {row.priority}</p>
          </div>
        </div>
      ),
    },
    {
      key: "student",
      label: "Student",
      render: (row) => (
        <div>
          <p className="text-sm text-gray-700">{row.createdBy?.name || "—"}</p>
          <p className="text-xs text-gray-400">{row.createdBy?.email}</p>
        </div>
      ),
    },
    { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} size="sm" /> },
    { key: "createdAt", label: "Scheduled", render: (row) => <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span> },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex gap-2">
          {row.status !== "closed" && row.status !== "resolved" && (
            <>
              <Button size="sm" variant="soft" onClick={(e) => { e.stopPropagation(); setShowStatusModal(row); }}>
                Update
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm("Cancel this session?")) cancelSession.mutate(row._id);
                }}
              >
                Cancel
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sessions</h1>
          <p className="text-sm text-gray-500 mt-1">Schedule and manage counseling sessions</p>
        </div>
        <Button onClick={() => setShowScheduleModal(true)}>
          <RiAddLine /> Schedule Session
        </Button>
      </div>

      <DataTable
        data={sessionListData?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={sessionListData?.pagination?.total || 0}
        totalPages={sessionListData?.pagination?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        filters={[{ key: "status", label: "Status", options: SESSION_STATUS }]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No sessions found"
        tableId="sessions"
      />

      {/* Schedule Session Modal */}
      <Modal isOpen={showScheduleModal} onClose={() => setShowScheduleModal(false)} title="Schedule Session">
        <form onSubmit={handleSubmit(onSchedule)} className="space-y-4">
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Student</label>
            <select
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary-500"
              {...register("studentId", { required: "Student is required" })}
            >
              <option value="">Select student</option>
               {studentsData?.data?.map((s) => {
                 const u = s.userId || {};
                 return (
                   <option key={s._id} value={s._id}>{u.name} — {u.email}</option>
                 );
               })}
            </select>
            {errors.studentId && <p className="text-sm text-red-500">{errors.studentId.message}</p>}
          </div>
          <Input
            label="Subject (optional)"
            placeholder="e.g. Career guidance"
            {...register("subject")}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Preferred Date"
              type="date"
              error={errors.preferredDate?.message}
              {...register("preferredDate", { required: "Date required" })}
            />
            <Input
              label="Preferred Time"
              type="time"
              error={errors.preferredTime?.message}
              {...register("preferredTime", { required: "Time required" })}
            />
          </div>
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Type</label>
            <select
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary-500"
              {...register("type")}
            >
              <option value="video">Video</option>
              <option value="call">Call</option>
            </select>
          </div>
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Notes (optional)</label>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 resize-none"
              {...register("notes")}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" type="button" onClick={() => setShowScheduleModal(false)}>Cancel</Button>
            <Button type="submit" loading={scheduleSession.isPending}>Schedule</Button>
          </div>
        </form>
      </Modal>

      {/* Update Status Modal */}
      <Modal isOpen={!!showStatusModal} onClose={() => setShowStatusModal(null)} title="Update Session Status">
        <form onSubmit={submitStatus(onStatusUpdate)} className="space-y-4">
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Status</label>
            <select
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary-500"
              defaultValue={showStatusModal?.status}
              {...regStatus("status", { required: true })}
            >
              {SESSION_STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" type="button" onClick={() => setShowStatusModal(null)}>Cancel</Button>
            <Button type="submit" loading={updateStatus.isPending}>Update</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
