"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RiEditLine, RiDeleteBinLine, RiLoader4Line } from "react-icons/ri";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import { getCampaignById, deleteCampaign, updateCampaign } from "@/feature/cms/api/cms.service";

const getCampaignStatusBadge = (status) => {
  const map = {
    active:   { bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-200", dot: "bg-emerald-500", label: "Active" },
    paused:   { bg: "bg-amber-50",   text: "text-amber-600",   border: "border-amber-200",   dot: "bg-amber-500",   label: "Paused" },
    inactive: { bg: "bg-gray-100",   text: "text-gray-600",    border: "border-gray-200",    dot: "bg-gray-400",    label: "Inactive" },
    draft:    { bg: "bg-gray-100",   text: "text-gray-600",    border: "border-gray-200",    dot: "bg-gray-400",    label: "Draft" },
  };
  const c = map[status?.toLowerCase()] || map.draft;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-semibold uppercase tracking-wider rounded-lg border ${c.bg} ${c.text} ${c.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
};

export default function CampaignDetailPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = params.campaignId;
  const queryClient = useQueryClient();

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["campaign", campaignId],
    queryFn: () => getCampaignById(campaignId),
    enabled: !!campaignId,
  });

  const defaultFormData = useMemo(() => ({
    name:           data?.name           || "",
    type:           data?.type           || "",
    title:          data?.title          || "",
    message:        data?.message        || "",
    targetAudience: data?.targetAudience || "",
    scheduledAt:    data?.scheduledAt ? data.scheduledAt.split("T")[0] : "",
    budget:         data?.budget         || "",
    status:         data?.status         || "draft",
  }), [data]);

  const [formData, setFormData] = useState(defaultFormData);

  const startEditing = () => {
    setFormData(defaultFormData);
    setIsEditing(true);
  };

  const updateMutation = useMutation({
    mutationFn: (payload) => updateCampaign(campaignId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
      queryClient.invalidateQueries({ queryKey: ["cms-campaigns"] });
      setIsEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteCampaign(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cms-campaigns"] });
      router.push("/dashboard/cms/campaigns");
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const saveChanges = () => {
    updateMutation.mutate(formData);
  };

  // Use ConfirmModal instead of window.confirm
  const handleDeleteConfirmed = () => {
    deleteMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <RiLoader4Line className="text-4xl animate-spin text-primary-600" />
      </div>
    );
  }

  if (isError || !data) {
    return <div className="text-center text-red-500 py-12">Failed to load campaign.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="text-sm text-blue-600 hover:underline">
          ← Back
        </button>
      </div>

      <Card className="p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="text-2xl font-bold text-gray-900 border border-gray-200 rounded-lg px-3 py-2 w-full"
              />
            ) : (
              <h1 className="text-2xl font-bold text-gray-900">{data.name}</h1>
            )}
            <div className="mt-2 flex items-center gap-3">
              {!isEditing && getCampaignStatusBadge(data.status)}
              <span className="text-sm text-gray-500">{data.type}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing && (
              <>
                <Button variant="secondary" size="sm" onClick={startEditing}>
                  <RiEditLine className="mr-1" /> Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setIsDeleteModalOpen(true)}
                  loading={deleteMutation.isPending}
                >
                  <RiDeleteBinLine className="mr-1" /> Delete
                </Button>
              </>
            )}
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <input type="text" name="type" value={formData.type} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input type="text" name="title" value={formData.title} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
                <input type="text" name="targetAudience" value={formData.targetAudience} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Scheduled At</label>
                <input type="date" name="scheduledAt" value={formData.scheduledAt} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Budget (Rs.)</label>
                <input type="number" name="budget" value={formData.budget} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea name="message" value={formData.message} onChange={handleChange} rows="4" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Button type="button" onClick={saveChanges} loading={updateMutation.isPending}>
                Save Changes
              </Button>
              <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <DetailRow label="Title" value={data.title} />
            <DetailRow label="Message" value={data.message} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DetailRow label="Target Audience" value={data.targetAudience} />
              <DetailRow label="Scheduled At" value={data.scheduledAt ? new Date(data.scheduledAt).toLocaleString() : null} />
              <DetailRow label="Budget" value={data.budget ? `Rs.${Number(data.budget).toLocaleString("en-IN")}` : null} />
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Created At</p>
                <p className="text-gray-900">{new Date(data.createdAt).toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Delete Confirmation Modal — replaces window.confirm */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Campaign"
        message="Are you sure you want to delete this campaign? This action cannot be undone."
        confirmLabel="Delete"
        confirmVariant="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
}

function DetailRow({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
      <p className="text-gray-900 whitespace-pre-wrap">{value}</p>
    </div>
  );
}
