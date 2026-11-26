"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import {
  useUsers,
  useDeleteUser,
  useUpdateUserStatus,
  useResetPassword,
  useForceLogout,
} from "../hooks/useUser";
import { useTableParams } from "@/shared/hooks/useTableParams";
import { useRouter, usePathname } from "next/navigation";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import { formatDate } from "@/utils/helpers";
import ResetPasswordModal from "./ResetPasswordModal";
import UserActivityModal from "./UserActivityModal";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import {
  RiUserLine,
  RiShieldFlashLine,
  RiLogoutBoxRLine,
  RiToggleLine,
  RiDeleteBin6Line,
  RiCalendarLine,
  RiShieldLine,
  RiPulseLine,
} from "react-icons/ri";

// tableParams prop: if parent (UsersPage) passes its own search/filter/page state, use it.
// Otherwise fall back to internal state (when UserList is used standalone).
const UserList = ({ onEdit, tableParams: externalTableParams }) => {
  const router = useRouter();
  const pathname = usePathname();
  const internalTableParams = useTableParams({ limit: 10 });
  const { params, queryParams, handleSearch, handleFilter, handlePageChange } =
    externalTableParams || internalTableParams;

  const [resetPasswordUserId, setResetPasswordUserId] = useState(null);
  const [resetPasswordUserName, setResetPasswordUserName] = useState("");
  const [activityUserId, setActivityUserId] = useState(null);
  const [activityUserName, setActivityUserName] = useState("");

  const [confirmState, setConfirmState] = useState({ open: false, title: "", message: "", onConfirm: null, variant: "danger" });

  const handleConfirmAction = () => {
    if (confirmState.onConfirm) confirmState.onConfirm();
    setConfirmState({ open: false, title: "", message: "", onConfirm: null, variant: "danger" });
  };

  const openConfirm = ({ title, message, onConfirm, variant = "danger" }) => {
    setConfirmState({ open: true, title, message, onConfirm, variant });
  };

  const { data, isLoading } = useUsers(queryParams);
  const deleteMutation = useDeleteUser();
  const statusMutation = useUpdateUserStatus();
  const resetPasswordMutation = useResetPassword();
  const logoutMutation = useForceLogout();

  const users = data?.data || [];
  const pagination = data?.pagination;

  const handleSort = (order) => handleFilter("sortOrder", order);

  const handleDelete = (user) => {
    openConfirm({
      title: "Delete User",
      message: `Are you sure you want to delete "${user.name}"? This action cannot be undone.`,
      onConfirm: () => deleteMutation.mutate(user._id),
      variant: "danger"
    });
  };

  const handleStatusToggle = (user) => {
    if (user.isBlocked) {
      statusMutation.mutate({ id: user._id, status: "active" });
      return;
    }
    const newStatus = user.isActive ? "inactive" : "active";
    statusMutation.mutate({ id: user._id, status: newStatus });
  };

  const handleBlock = (user) => {
    if (user.isBlocked) {
      openConfirm({
        title: "Unblock User",
        message: `Unblock "${user.name}"? They will be able to login again.`,
        onConfirm: () => statusMutation.mutate({ id: user._id, status: "active" }),
        variant: "primary"
      });
    } else {
      openConfirm({
        title: "Block User",
        message: `Block "${user.name}"? They will not be able to login.`,
        onConfirm: () => statusMutation.mutate({ id: user._id, status: "blocked" }),
        variant: "danger"
      });
    }
  };

  const handleForceLogout = (user) => {
    openConfirm({
      title: "Force Logout",
      message: `Force logout "${user.name}" from all devices?`,
      onConfirm: () => logoutMutation.mutate(user._id),
      variant: "danger"
    });
  };

  const columns = [
    {
      key: "userInfo",
      label: "User Details",
      render: (user) => {
        const handleClick = () => {
          const basePath = pathname.includes("/super-admin")
            ? "/dashboard/super-admin/users"
            : "/dashboard/users";
          router.push(`${basePath}/${user._id}`);
        };
        return (
          <div
            className="flex items-center gap-4 cursor-pointer group"
            onClick={handleClick}
          >
            <div className="h-10 w-10 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200 shrink-0">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-sm font-bold text-gray-500 uppercase">
                  {user.name?.charAt(0) || "U"}
                </span>
              )}
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm group-hover:text-primary-600 group-hover:underline transition-colors">
                {user.name}
              </p>
              <p className="text-xs text-gray-500">{user.email}</p>
              {user.phone && (
                <p className="text-xs text-gray-400 mt-0.5">{user.phone}</p>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: "role",
      label: "Role",
      render: (user) => {
        const roleConfig = {
          student: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-100" },
          college: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-100" },
          agent: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-100" },
          counselor: { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-100" },
          finance: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-100" },
          admin: { bg: "bg-slate-100", text: "text-slate-700", border: "border-slate-200" },
          super_admin: { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-100" },
        };
        const cfg =
          roleConfig[user.role] || {
            bg: "bg-gray-50",
            text: "text-gray-500",
            border: "border-gray-100",
          };
        return (
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border ${cfg.bg} ${cfg.text} ${cfg.border}`}
          >
            {user.role?.replace("_", " ")}
          </span>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (user) => {
        if (user.isBlocked) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-600 uppercase tracking-wider border border-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              Blocked
            </span>
          );
        }
        if (!user.isActive) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-gray-100 text-gray-500 uppercase tracking-wider border border-gray-200">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
              Inactive
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-600 uppercase tracking-wider border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active
          </span>
        );
      },
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (user) => (
        <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
          <RiCalendarLine className="text-gray-400" />
          {formatDate(user.createdAt)}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (user) => (
        <ActionButtons
          primaryAction={{
            label: "Edit",
            onClick: (e) => {
              e.stopPropagation();
              onEdit(user);
            },
            variant: "outline",
            size: "sm",
          }}
          secondaryActions={[
            {
              label: user.isActive && !user.isBlocked
                ? "Deactivate Account"
                : "Activate Account",
              onClick: (e) => {
                e.stopPropagation();
                handleStatusToggle(user);
              },
              icon: <RiToggleLine className="mr-2 h-4 w-4" />,
            },
            {
              label: user.isBlocked ? "Unblock User" : "Block User",
              onClick: (e) => {
                e.stopPropagation();
                handleBlock(user);
              },
              icon: <RiShieldLine className="mr-2 h-4 w-4" />,
            },
            {
              label: "View Activity",
              onClick: (e) => {
                e.stopPropagation();
                setActivityUserId(user._id);
                setActivityUserName(user.name);
              },
              icon: <RiPulseLine className="mr-2 h-4 w-4" />,
            },
            {
              label: "Reset Password",
              onClick: (e) => {
                e.stopPropagation();
                setResetPasswordUserId(user._id);
                setResetPasswordUserName(user.name);
              },
              icon: <RiShieldFlashLine className="mr-2 h-4 w-4" />,
            },
            {
              label: "Force Logout",
              onClick: (e) => {
                e.stopPropagation();
                handleForceLogout(user);
              },
              icon: <RiLogoutBoxRLine className="mr-2 h-4 w-4" />,
            },
            {
              label: "Delete User",
              onClick: (e) => {
                e.stopPropagation();
                handleDelete(user);
              },
              icon: <RiDeleteBin6Line className="mr-2 h-4 w-4 text-red-500" />,
              className: "text-red-600",
            },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <DataTable
        data={users}
        columns={columns}
        isLoading={isLoading}
        totalItems={pagination?.total || 0}
        totalPages={pagination?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        searchValue={params.search}
        onSearch={(value) => handleSearch(value)}
        onPageChange={handlePageChange}
        onSort={handleSort}
        sortOrder={params.sortOrder || "desc"}
        tableId="users"
      />

      {/* Reset Password Modal */}
      <ResetPasswordModal
        isOpen={!!resetPasswordUserId}
        userId={resetPasswordUserId}
        userName={resetPasswordUserName}
        onClose={() => {
          setResetPasswordUserId(null);
          setResetPasswordUserName("");
        }}
      />

      <UserActivityModal
        isOpen={!!activityUserId}
        userId={activityUserId}
        userName={activityUserName}
        onClose={() => {
          setActivityUserId(null);
          setActivityUserName("");
        }}
      />

      <ConfirmModal
        isOpen={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmVariant={confirmState.variant}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState({ ...confirmState, open: false })}
      />
    </>
  );
};

export default UserList;
