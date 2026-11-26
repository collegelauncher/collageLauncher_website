"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useCounselorLeads,
  useCounselorLead,
  useUpdateLeadStatus,
  useAddLeadNote,
  useConvertLead,
} from "../hooks/useCounselor";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import Modal from "@/shared/components/common/Model";
import { formatDate } from "@/utils/helpers";
import {
  RiArrowLeftLine,
  RiLoader4Line,
  RiUserAddLine,
  RiStickyNoteLine,
  RiMapPinLine,
} from "react-icons/ri";

const STATUS_OPTIONS = [
  { value: "new", label: "New", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "contacted", label: "Contacted", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "qualified", label: "Qualified", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { value: "converted", label: "Converted", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "lost", label: "Lost", color: "bg-red-50 text-red-700 border-red-200" },
];

function LeadStatusBadge({ status }) {
  const cfg = STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}

// ─── Lead Detail ─────────────────────────────────────────────────────────────
function LeadDetail({ leadId, onBack }) {
  const { data: leadData, isLoading, isError } = useCounselorLead(leadId);
  const updateStatus = useUpdateLeadStatus();
  const addNote = useAddLeadNote(leadId);
  const convertLead = useConvertLead();

  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");

  const { register: regNote, handleSubmit: submitNote, reset: resetNote } = useForm();
  const { register: regConvert, handleSubmit: submitConvert } = useForm();

  const onAddNote = (values) => {
    addNote.mutate(values, { onSuccess: () => { resetNote(); setShowNoteModal(false); } });
  };

  const onUpdateStatus = () => {
    if (!selectedStatus) return;
    updateStatus.mutate(
      { id: leadId, status: selectedStatus },
      { onSuccess: () => setShowStatusModal(false) }
    );
  };

  const onConvert = (values) => {
    convertLead.mutate(
      { id: leadId, ...values },
      { onSuccess: () => setShowConvertModal(false) }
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
        <p className="text-sm text-red-500 font-medium">Failed to load lead details. Please try again.</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
        >
          Back to Leads
        </button>
      </div>
    );
  }

  const lead = leadData?.data;
  if (!lead) return null;

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
      >
        <RiArrowLeftLine />
        Back to Leads
      </button>

      {/* Lead Header */}
      <Card className="flex flex-col sm:flex-row sm:items-start gap-5">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl font-bold text-gray-900">{lead.name}</h2>
            <LeadStatusBadge status={lead.status} />
          </div>
          <p className="text-sm text-gray-500">{lead.email}</p>
          <p className="text-sm text-gray-500">{lead.phone}</p>
          {lead.collegeInterest && (
            <p className="text-sm text-gray-500 flex items-center gap-1">
              <RiMapPinLine className="text-gray-400" />
              Interested in: {lead.collegeInterest.name}
            </p>
          )}
          {lead.campaignId && (
            <p className="text-xs text-gray-400">
              Source: {lead.source} · Campaign: {lead.campaignId.name}
            </p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          {lead.status !== "converted" && lead.status !== "lost" && (
            <Button variant="soft" size="sm" onClick={() => setShowStatusModal(true)}>
              Update Status
            </Button>
          )}
          <Button variant="soft" size="sm" onClick={() => setShowNoteModal(true)}>
            <RiStickyNoteLine /> Note
          </Button>
          {lead.status !== "converted" && (
            <Button size="sm" onClick={() => setShowConvertModal(true)}>
              <RiUserAddLine /> Convert
            </Button>
          )}
        </div>
      </Card>

      {/* Notes */}
      <Card padding={false}>
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Notes</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {!(lead.notes || []).length ? (
            <p className="text-sm text-gray-400 px-6 py-6 text-center">No notes yet</p>
          ) : (
            (lead.notes || []).map((note, i) => (
              <div key={note._id || i} className="px-6 py-4">
                <p className="text-sm text-gray-700">{note.note}</p>
                <p className="text-xs text-gray-400 mt-1">{formatDate(note.addedAt)}</p>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Add Note Modal */}
      <Modal isOpen={showNoteModal} onClose={() => setShowNoteModal(false)} title="Add Note">
        <form onSubmit={submitNote(onAddNote)} className="space-y-4">
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Note</label>
            <textarea
              rows={4}
              placeholder="Write your note..."
              className="w-full rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 resize-none"
              {...regNote("note", { required: true })}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" type="button" onClick={() => setShowNoteModal(false)}>Cancel</Button>
            <Button type="submit" loading={addNote.isPending}>Add Note</Button>
          </div>
        </form>
      </Modal>

      {/* Update Status Modal */}
      <Modal isOpen={showStatusModal} onClose={() => setShowStatusModal(false)} title="Update Lead Status">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {STATUS_OPTIONS.filter((s) => s.value !== "converted").map((s) => (
              <button
                key={s.value}
                onClick={() => setSelectedStatus(s.value)}
                className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                  selectedStatus === s.value
                    ? `${s.color} border-2`
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowStatusModal(false)}>Cancel</Button>
            <Button loading={updateStatus.isPending} disabled={!selectedStatus} onClick={onUpdateStatus}>
              Update
            </Button>
          </div>
        </div>
      </Modal>

      {/* Convert Modal */}
      <Modal isOpen={showConvertModal} onClose={() => setShowConvertModal(false)} title="Convert Lead to Student">
        <form onSubmit={submitConvert(onConvert)} className="space-y-4">
          <p className="text-sm text-gray-500">Leave fields empty to use lead's existing data.</p>
          <Input label="Name (optional)" placeholder={lead.name} {...regConvert("name")} />
          <Input label="Email (optional)" type="email" placeholder={lead.email} {...regConvert("email")} />
          <Input label="Phone (optional)" placeholder={lead.phone} {...regConvert("phone")} />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" type="button" onClick={() => setShowConvertModal(false)}>Cancel</Button>
            <Button type="submit" loading={convertLead.isPending}>Convert to Student</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ─── Leads List ───────────────────────────────────────────────────────────────
export default function LeadsPage() {
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const { params, queryParams, handleSearch, handleFilter, handlePageChange } = useTableParams();
  const { data: leadListResponse, isLoading } = useCounselorLeads(queryParams);
  const leadListData = leadListResponse?.data || {};

  if (selectedLeadId) {
    return <LeadDetail leadId={selectedLeadId} onBack={() => setSelectedLeadId(null)} />;
  }

  const columns = [
    {
      key: "name",
      label: "Lead",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{row.name}</p>
          <p className="text-xs text-gray-400">{row.email}</p>
        </div>
      ),
    },
    { key: "phone", label: "Phone", render: (row) => <span className="text-sm text-gray-600">{row.phone || "—"}</span> },
    {
      key: "status",
      label: "Status",
      render: (row) => <LeadStatusBadge status={row.status} />,
    },
    {
      key: "source",
      label: "Source",
      render: (row) => (
        <div>
          <p className="text-sm text-gray-700">{row.source || "—"}</p>
          {row.campaignId && <p className="text-xs text-gray-400">{row.campaignId.name}</p>}
        </div>
      ),
    },
    {
      key: "collegeInterest",
      label: "College Interest",
      render: (row) => <span className="text-sm text-gray-600">{row.collegeInterest?.name || "—"}</span>,
    },
    { key: "createdAt", label: "Created", render: (row) => <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Leads</h1>
        <p className="text-sm text-gray-500 mt-1">Track and manage your leads pipeline</p>
      </div>

      {/* Summary */}
      {leadListData?.summary && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[
            { label: "Total", value: leadListData.summary.total, color: "bg-gray-50 text-gray-700" },
            { label: "New", value: leadListData.summary.new, color: "bg-blue-50 text-blue-700" },
            { label: "Contacted", value: leadListData.summary.contacted, color: "bg-amber-50 text-amber-700" },
            { label: "Qualified", value: leadListData.summary.qualified, color: "bg-purple-50 text-purple-700" },
            { label: "Converted", value: leadListData.summary.converted, color: "bg-emerald-50 text-emerald-700" },
            { label: "Lost", value: leadListData.summary.lost, color: "bg-red-50 text-red-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-3 ${s.color}`}>
              <p className="text-xl font-bold">{s.value ?? 0}</p>
              <p className="text-xs font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <DataTable
        data={leadListData?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={leadListData?.pagination?.total || 0}
        totalPages={leadListData?.pagination?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        searchPlaceholder="Search leads..."
        searchValue={params.search}
        onSearch={handleSearch}
        filters={[
          {
            key: "status",
            label: "Status",
            options: STATUS_OPTIONS,
          },
        ]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        onRowClick={(row) => row && setSelectedLeadId(row._id)}
        emptyMessage="No leads found"
        tableId="leads"
      />
    </div>
  );
}
