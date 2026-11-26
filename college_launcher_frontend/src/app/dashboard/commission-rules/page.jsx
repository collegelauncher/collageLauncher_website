"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import {
  useCommissionRules,
  useDeleteCommissionRule,
  useCreateCommissionRule,
  useUpdateCommissionRule
} from "@/feature/super-admin/hooks/useCommissionRule";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Card from "@/shared/components/ui/Card";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import Button from "@/shared/components/ui/Button";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import Input from "@/shared/components/ui/Input";
import Select from "@/shared/components/ui/Select";

import {
  RiEditLine,
  RiDeleteBin2Line,
  RiAddLine
} from "react-icons/ri";

const CommissionRulesList = () => {
  const {
    params,
    queryParams,
    handleSearch,
    handleFilter,
    handlePageChange
  } = useTableParams({ limit: 10 });

  const { data, isLoading } = useCommissionRules(queryParams);
  const deleteRule = useDeleteCommissionRule();
  const createMutation = useCreateCommissionRule();
  const updateMutation = useUpdateCommissionRule();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRule, setSelectedRule] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    commissionType: "percentage",
    percentage: "",
    agentType: "sales",
    status: "active",
    description: ""
  });

  const commissionRules = data?.data || [];
  const pagination = data?.pagination || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      commissionType: formData.commissionType,
      percentage: parseFloat(formData.percentage),
      agentType: formData.agentType,
      status: formData.status,
      description: formData.description
    };

    if (selectedRule) {
      updateMutation.mutate({ id: selectedRule._id, data: payload }, {
        onSuccess: () => {
          toast.success("Commission rule updated successfully.");
          setModalOpen(false);
        },
        onError: (err) => {
          toast.error(err?.response?.data?.message || "Failed to update commission rule.");
        }
      });
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success("Commission rule created successfully.");
          setModalOpen(false);
        },
        onError: (err) => {
          toast.error(err?.response?.data?.message || "Failed to create commission rule.");
        }
      });
    }
  };

  const handleDelete = async () => {
    if (!ruleToDelete) return;
    try {
      await deleteRule.mutateAsync(ruleToDelete._id);
      toast.success(`Commission rule "${ruleToDelete.name}" deleted successfully.`);
      setDeleteConfirmOpen(false);
      setRuleToDelete(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete rule. Please try again.");
    }
  };

  const columns = [
    {
      key: "name",
      label: "Rule Name",
      render: (rule) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
            <RiAddLine className="text-xl text-blue-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{rule.name}</p>
          </div>
        </div>
      )
    },
    {
      key: "commissionType",
      label: "Commission Type",
      render: (rule) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center">
            {rule.commissionType === "percentage" ? (
              <RiAddLine className="text-xl text-green-600" />
            ) : (
              <RiEditLine className="text-xl text-green-600" />
            )}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm capitalize">{rule.commissionType}</p>
          </div>
        </div>
      )
    },
    {
      key: "percentage",
      label: "Percentage",
      render: (rule) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-yellow-50 border border-yellow-100 flex items-center justify-center">
            <RiAddLine className="text-xl text-yellow-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{rule.percentage}%</p>
          </div>
        </div>
      )
    },
    {
      key: "agentType",
      label: "Agent Type",
      render: (rule) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center">
            <RiAddLine className="text-xl text-purple-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm capitalize">{rule.agentType}</p>
          </div>
        </div>
      )
    },
    {
      key: "status",
      label: "Status",
      render: (rule) => {
        const statusConfig = {
          active: "bg-green-50 text-green-700 border border-green-100",
          inactive: "bg-rose-50 text-rose-700 border border-rose-100"
        };
        return (
          <span
            className={`inline-flex items-center rounded-xl px-3 py-1.5 text-xs font-bold capitalize ${statusConfig[rule.status]}`}
          >
            {rule.status}
          </span>
        );
      }
    },
    {
      key: "actions",
      label: "Actions",
      render: (rule) => (
        <div onClick={(e) => e.stopPropagation()}>
          <ActionButtons
            primaryAction={{
              label: "Edit",
              props: {
                size: "sm",
                variant: "outline",
                className: "min-w-[90px] !px-4 !py-2 text-xs font-semibold",
              },
              onClick: () => {
                setSelectedRule(rule);
                setFormData({
                  name: rule.name || "",
                  commissionType: rule.commissionType || "percentage",
                  percentage: rule.percentage?.toString() || "",
                  agentType: rule.agentType || "sales",
                  status: rule.status || "active",
                  description: rule.description || ""
                });
                setModalOpen(true);
              }
            }}
            secondaryActions={[
              {
                label: "Delete",
                icon: (
                  <RiDeleteBin2Line className="text-xl text-rose-600" />
                ),
                onClick: () => {
                  setRuleToDelete(rule);
                  setDeleteConfirmOpen(true);
                },
                disabled: deleteRule.isPending
              }
            ]}
          />
        </div>
      )
    }
  ];

  return (
    <>
      <Card className="overflow-hidden border border-gray-100 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 sm:mb-0">Commission Rules</h2>
          <Button
            variant="default"
            className="flex items-center gap-2 mb-4 sm:mb-0"
            onClick={() => {
              setSelectedRule(null);
              setFormData({
                name: "",
                commissionType: "percentage",
                percentage: "",
                agentType: "sales",
                status: "active",
                description: ""
              });
              setModalOpen(true);
            }}
          >
            <RiAddLine className="text-xl" />
            Add New Rule
          </Button>
        </div>
        <DataTable
          data={commissionRules}
          columns={columns}
          isLoading={isLoading}
          totalItems={pagination.total || 0}
          totalPages={pagination.totalPages || 1}
          currentPage={params.page}
          itemsPerPage={params.limit}
          onPageChange={handlePageChange}
          searchValue={params.search}
          onSearch={handleSearch}
          searchPlaceholder="Search commission rules..."
          filters={[
            {
              key: "status",
              label: "All Status",
              options: [
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" }
              ]
            }
          ]}
          filterValues={{ status: params.status }}
          onFilter={handleFilter}
          emptyMessage="No commission rules found"
          tableId="commission-rules"
        />
      </Card>

      {/* Edit/Create Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />

          {/* Panel */}
          <div className="relative z-10 bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-fadeIn border border-gray-100 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              {selectedRule ? "Edit Commission Rule" : "Create Commission Rule"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Rule Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Sales percentage"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Commission Type</label>
                <Select
                  value={formData.commissionType}
                  onValueChange={(val) => setFormData({ ...formData, commissionType: val })}
                  required
                  options={[
                    { value: "percentage", label: "Percentage" },
                    { value: "fixed", label: "Fixed" },
                  ]}
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Percentage / Amount</label>
                <Input
                  type="number"
                  value={formData.percentage}
                  onChange={(e) => setFormData({ ...formData, percentage: e.target.value })}
                  placeholder="e.g. 5"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Agent Type</label>
                <Select
                  value={formData.agentType}
                  onValueChange={(val) => setFormData({ ...formData, agentType: val })}
                  required
                  options={[
                    { value: "sales", label: "Sales" },
                    { value: "delivery", label: "Delivery" },
                    { value: "partner", label: "Partner" },
                  ]}
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Status</label>
                <Select
                  value={formData.status}
                  onValueChange={(val) => setFormData({ ...formData, status: val })}
                  required
                  options={[
                    { value: "active", label: "Active" },
                    { value: "inactive", label: "Inactive" },
                  ]}
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Description</label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Optional details..."
                />
              </div>

              <div className="flex items-center gap-3 pt-6 border-t border-gray-100 mt-8">
                <Button
                  type="submit"
                  variant="primary"
                  loading={selectedRule ? updateMutation.isPending : createMutation.isPending}
                >
                  {selectedRule ? "Save Changes" : "Create Rule"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={deleteConfirmOpen}
        title="Delete Commission Rule"
        message={`Are you sure you want to delete the commission rule "${ruleToDelete?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        isLoading={deleteRule.isPending}
        onConfirm={handleDelete}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setRuleToDelete(null);
        }}
      />
    </>
  );
};

export default CommissionRulesList;
