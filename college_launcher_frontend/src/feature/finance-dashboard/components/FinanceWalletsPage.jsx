"use client";

import { useState } from "react";
import { useFinanceWallets, useFinanceWalletByUser } from "../hooks/useFinance";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import { formatDate } from "@/utils/helpers";
import {
  RiWalletLine,
  RiArrowUpLine,
  RiArrowDownLine,
  RiCloseLine,
  RiLoader4Line,
} from "react-icons/ri";

function WalletDetailDrawer({ userId, onClose }) {
  const { data, isLoading } = useFinanceWalletByUser(userId);
  const wallet = data?.data?.wallet;
  const txns   = data?.data?.recentTransactions || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md h-full overflow-y-auto shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Wallet Detail</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
          >
            <RiCloseLine />
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center flex-1">
            <RiLoader4Line className="animate-spin text-3xl text-primary-600" />
          </div>
        ) : (
          <div className="flex-1 p-6 space-y-6">
            {/* Agent info */}
            <div className="space-y-1">
              <p className="text-base font-semibold text-gray-900">
                {wallet?.userId?.name || "—"}
              </p>
              <p className="text-sm text-gray-400">{wallet?.userId?.email}</p>
              <span className="text-xs bg-primary-50 text-primary-600 px-2 py-0.5 rounded-lg capitalize">
                {wallet?.userId?.role}
              </span>
            </div>

            {/* Balance cards */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Balance",    value: wallet?.balance,        color: "bg-primary-50 text-primary-700" },
                { label: "Earned",     value: wallet?.totalEarned,    color: "bg-emerald-50 text-emerald-700" },
                { label: "Withdrawn",  value: wallet?.totalWithdrawn, color: "bg-amber-50 text-amber-700" },
              ].map((s) => (
                <div key={s.label} className={`rounded-xl p-3 ${s.color}`}>
                  <p className="text-base font-bold">₹{(s.value ?? 0).toLocaleString()}</p>
                  <p className="text-xs font-medium mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Recent transactions */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Recent Transactions
              </h3>
              <div className="space-y-2">
                {txns.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">No transactions</p>
                ) : (
                  txns.map((t) => (
                    <div
                      key={t._id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors"
                    >
                      <div
                        className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                          t.type === "credit"
                            ? "bg-emerald-50 text-emerald-500"
                            : "bg-red-50 text-red-500"
                        }`}
                      >
                        {t.type === "credit" ? (
                          <RiArrowUpLine className="text-sm" />
                        ) : (
                          <RiArrowDownLine className="text-sm" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-700 truncate">
                          {t.description || t.source}
                        </p>
                        <p className="text-xs text-gray-400">{formatDate(t.createdAt)}</p>
                      </div>
                      <span
                        className={`text-sm font-semibold ${
                          t.type === "credit" ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {t.type === "credit" ? "+" : "-"}₹
                        {(t.amount ?? 0).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function FinanceWalletsPage() {
  const { params, queryParams, handleSearch, handlePageChange } = useTableParams();
  const { data, isLoading } = useFinanceWallets(queryParams);
  const [selectedUser, setSelectedUser] = useState(null);

  const totals = data?.data?.totals;

  const columns = [
    {
      key: "agent",
      label: "Agent",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{row.userId?.name || "—"}</p>
          <p className="text-xs text-gray-400">{row.userId?.email}</p>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span
          className={`text-xs font-medium px-2 py-1 rounded-lg ${
            row.userId?.isActive
              ? "bg-emerald-50 text-emerald-600"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {row.userId?.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "balance",
      label: "Balance",
      render: (row) => (
        <span className="text-sm font-bold text-primary-600">
          ₹{(row.balance ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "earned",
      label: "Total Earned",
      render: (row) => (
        <span className="text-sm font-semibold text-emerald-600">
          ₹{(row.totalEarned ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "withdrawn",
      label: "Withdrawn",
      render: (row) => (
        <span className="text-sm text-amber-600">
          ₹{(row.totalWithdrawn ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (row) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSelectedUser(row.userId?._id)}
        >
          <RiWalletLine /> View
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Agent Wallets</h1>
        <p className="text-sm text-gray-500 mt-1">
          View and manage agent wallet balances
        </p>
      </div>

      {totals && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Balance",   value: totals.totalBalance,   color: "bg-primary-50 text-primary-700" },
            { label: "Total Earned",    value: totals.totalEarned,    color: "bg-emerald-50 text-emerald-700" },
            { label: "Total Withdrawn", value: totals.totalWithdrawn, color: "bg-amber-50 text-amber-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-xl font-bold">₹{(s.value ?? 0).toLocaleString()}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <DataTable
        data={data?.data?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={data?.data?.total || 0}
        totalPages={data?.data?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search agent name, email..."
        onPageChange={handlePageChange}
        emptyMessage="No wallets found"
        tableId="finance-wallets"
      />

      {selectedUser && (
        <WalletDetailDrawer
          userId={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </div>
  );
}
