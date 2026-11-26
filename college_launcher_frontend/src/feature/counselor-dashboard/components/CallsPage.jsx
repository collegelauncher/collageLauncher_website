"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useCounselorCalls,
  useScheduleCall,
  useUpdateCallOutcome,
  useCancelCall,
  useCounselorStudents,
} from "../hooks/useCounselor";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import Modal from "@/shared/components/common/Model";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import { formatDate } from "@/utils/helpers";
import { RiPhoneLine, RiAddLine } from "react-icons/ri";

const CALL_STATUS = [
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

export default function CallsPage() {
  const { params, queryParams, handleFilter, handlePageChange } = useTableParams();
  const { data: callListResponse, isLoading } = useCounselorCalls(queryParams);
  const callListData = callListResponse?.data || {};
  const scheduleCall = useScheduleCall();
  const updateOutcome = useUpdateCallOutcome();
  const cancelCall = useCancelCall();

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showOutcomeModal, setShowOutcomeModal] = useState(null); // call obj
  const { data: studentsListResponse } = useCounselorStudents({ page: 1, limit: 50 });
  const studentsData = studentsListResponse?.data || {};

  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const { register: regOutcome, handleSubmit: submitOutcome, reset: resetOutcome } = useForm();

  const onSchedule = (values) => {
    scheduleCall.mutate(values, { onSuccess: () => { reset(); setShowScheduleModal(false); } });
  };

  const onUpdateOutcome = (values) => {
    updateOutcome.mutate(
      { id: showOutcomeModal._id, ...values },
      { onSuccess: () => { resetOutcome(); setShowOutcomeModal(null); } }
    );
  };

  const columns = [
    {
      key: "subject",
      label: "Subject",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
            <RiPhoneLine className="text-blue-500 text-sm" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{row.subject || "Call"}</p>
            <p className="text-xs text-gray-400">{formatDate(row.scheduledAt)}</p>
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
          <p className="text-xs text-gray-400">{row.createdBy?.phone}</p>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex gap-2">
          {row.status === "open" && (
            <>
              <Button size="sm" variant="soft" onClick={(e) => { e.stopPropagation(); setShowOutcomeModal(row); }}>
                Update
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm("Cancel this call?")) cancelCall.mutate({ id: row._id });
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
          <h1 className="text-2xl font-bold text-gray-900">Calls</h1>
          <p className="text-sm text-gray-500 mt-1">Schedule and manage student calls</p>
        </div>
        <Button onClick={() => setShowScheduleModal(true)}>
          <RiAddLine /> Schedule Call
        </Button>
      </div>

      <DataTable
        data={callListData?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={callListData?.pagination?.total || 0}
        totalPages={callListData?.pagination?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        filters={[
          { key: "status", label: "Status", options: CALL_STATUS },
        ]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No calls scheduled"
        tableId="calls"
      />

      {/* Schedule Call Modal */}
      <Modal isOpen={showScheduleModal} onClose={() => setShowScheduleModal(false)} title="Schedule Call">
        <form onSubmit={handleSubmit(onSchedule)} className="space-y-4">
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Student</label>
            <select
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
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
            label="Subject"
            placeholder="e.g. Application guidance"
            {...register("subject")}
          />
          <Input
            label="Scheduled At"
            type="datetime-local"
            error={errors.scheduledAt?.message}
            {...register("scheduledAt", { required: "Date and time required" })}
          />
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Type</label>
            <select
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
              {...register("type")}
            >
              <option value="call">Call</option>
              <option value="video">Video</option>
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
            <Button type="submit" loading={scheduleCall.isPending}>Schedule</Button>
          </div>
        </form>
      </Modal>

      {/* Update Outcome Modal */}
      <Modal isOpen={!!showOutcomeModal} onClose={() => setShowOutcomeModal(null)} title="Update Call Outcome">
        <form onSubmit={submitOutcome(onUpdateOutcome)} className="space-y-4">
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Status</label>
            <select
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary-500"
              {...regOutcome("status")}
            >
              {CALL_STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Outcome</label>
            <textarea
              rows={3}
              placeholder="What was discussed..."
              className="w-full rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 resize-none"
              {...regOutcome("outcome")}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" type="button" onClick={() => setShowOutcomeModal(null)}>Cancel</Button>
            <Button type="submit" loading={updateOutcome.isPending}>Update</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
