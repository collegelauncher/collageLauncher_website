"use client";

import { useCommissionRule, useUpdateCommissionRule, useDeleteCommissionRule, useCreateCommissionRule } from "@/feature/super-admin/hooks/useCommissionRule";
import { use } from "react";
import toast from "react-hot-toast";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import Input from "@/shared/components/ui/Input";
import Select from "@/shared/components/ui/Select";
import Link from "next/link";

import {
  RiArrowLeftLine,
  RiCheckLine,
  RiCloseLine
} from "react-icons/ri";

const CommissionRuleDetail = ({ params }) => {
  const resolvedParams = use(params);
  const { ruleId } = resolvedParams;
  const isCreate = ruleId === "create";
  const router = useRouter();

  const { data: rule, isLoading } = useCommissionRule(isCreate ? null : ruleId, { enabled: !isCreate });
  const updateMutation = useUpdateCommissionRule();
  const deleteMutation = useDeleteCommissionRule();
  const createMutation = useCreateCommissionRule();

  const [isEditing, setIsEditing] = useState(isCreate);
  const [formData, setFormData] = useState({
    name: "",
    commissionType: "percentage",
    percentage: "",
    agentType: "sales",
    status: "active",
    description: ""
  });

  if (rule && !isEditing && !isCreate) {
    setFormData({
      name: rule.name || "",
      commissionType: rule.commissionType || "",
      percentage: rule.percentage?.toString() || "",
      agentType: rule.agentType || "",
      status: rule.status || "",
      description: rule.description || ""
    });
  }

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
    if (isCreate) {
      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success("Commission rule created successfully.");
          router.push("/dashboard/commission-rules");
        }
      });
    } else {
      updateMutation.mutate({ id: ruleId, data: payload }, {
        onSuccess: () => {
          setIsEditing(false);
          router.refresh();
        }
      });
    }
  };

  const handleDelete = () => {
    if (true) {
      deleteMutation.mutate(ruleId, {
        onSuccess: () => {
          router.push("/dashboard/commission-rules");
        }
      });
    }
  };

  if (isLoading) {
    return <div className="flex h-[200px] items-center justify-center">Loading...</div>;
  }

  if (!isCreate && !rule) {
    return <div className="flex h-[200px] items-center justify-center">Commission rule not found</div>;
  }

  return (
    <Card className="overflow-hidden border border-gray-100 shadow-sm">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard/commission-rules" className="text-sm text-gray-600 hover:text-gray-900">
            <RiArrowLeftLine className="text-xl" />
            Back to Commission Rules
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900 flex-1">
            {isCreate ? "Create Commission Rule" : rule.name}
          </h1>
          {!isEditing && !isCreate && (
            <Button
              variant="default"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2"
            >
              <RiCheckLine className="text-xl" />
              Edit
            </Button>
          )}
        </div>

        {!isEditing && !isCreate ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">Commission Type</p>
              <p className="text-base font-semibold text-gray-900 capitalize">{rule.commissionType}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">Percentage</p>
              <p className="text-base font-semibold text-gray-900">{rule.percentage}%</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">Agent Type</p>
              <p className="text-base font-semibold text-gray-900 capitalize">{rule.agentType}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">Status</p>
              <span
                className={`inline-flex items-center rounded-xl px-3 py-1.5 text-xs font-bold capitalize ${
                  rule.status === "active"
                    ? "bg-green-50 text-green-700 border border-green-100"
                    : "bg-rose-50 text-rose-700 border border-rose-100"
                }`}
              >
                {rule.status}
              </span>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">Description</p>
              <p className="text-base text-gray-700">{rule.description || "N/A"}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">Created At</p>
              <p className="text-base text-gray-600">
                {new Date(rule.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block">Rule Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block">Commission Type</label>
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
              <label className="text-sm font-medium text-gray-600 mb-2 block">Percentage</label>
              <Input
                type="number"
                value={formData.percentage}
                onChange={(e) => setFormData({ ...formData, percentage: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block">Agent Type</label>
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
              <label className="text-sm font-medium text-gray-600 mb-2 block">Status</label>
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
              <label className="text-sm font-medium text-gray-600 mb-2 block">Description</label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-3 pt-6 border-t border-gray-100 mt-8">
              <Button
                type="submit"
                variant="primary"
                loading={isCreate ? createMutation.isPending : updateMutation.isPending}
              >
                {isCreate ? "Create Rule" : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (isCreate) {
                    router.push("/dashboard/commission-rules");
                  } else {
                    setIsEditing(false);
                  }
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {!isCreate && (
          <div className="mt-8 pt-4 border-t border-gray-100">
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="flex items-center gap-2"
            >
              <RiCloseLine className="text-xl" />
              Delete Rule
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};

export default CommissionRuleDetail;