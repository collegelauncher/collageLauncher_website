"use client";

import { useAgentWallet } from "../hooks/useAgent";
import Card from "@/shared/components/ui/Card";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import { RiLoader4Line, RiWalletLine, RiArrowUpLine, RiArrowDownLine } from "react-icons/ri";
import { formatDate } from "@/utils/helpers";

export default function AgentWalletPage() {
  const { data, isLoading } = useAgentWallet();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  const { wallet, minPayoutAmount, recentTransactions = [] } = data || {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Wallet</h1>
        <p className="text-sm text-gray-500 mt-1">Real-time balance and transaction history</p>
      </div>

      {/* Wallet Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Current Balance", value: `₹${(wallet?.balance ?? 0).toLocaleString()}`, color: "bg-primary-50 text-primary-700 border-primary-100" },
          { label: "Available to Withdraw", value: `₹${(wallet?.availableForWithdrawal ?? 0).toLocaleString()}`, color: "bg-emerald-50 text-emerald-700 border-emerald-100" },
          { label: "Pending Withdrawal", value: `₹${(wallet?.pendingWithdrawalAmount ?? 0).toLocaleString()}`, color: "bg-amber-50 text-amber-700 border-amber-100" },
          { label: "Total Withdrawn", value: `₹${(wallet?.totalWithdrawn ?? 0).toLocaleString()}`, color: "bg-gray-50 text-gray-700 border-gray-100" },
        ].map((s) => (
          <div key={s.label} className={`rounded-2xl border p-5 ${s.color}`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {minPayoutAmount !== undefined && (
        <Card className="bg-blue-50 border-blue-100">
          <p className="text-sm text-blue-700">
            Minimum payout amount:{" "}
            <span className="font-semibold">₹{minPayoutAmount?.toLocaleString()}</span>. Go to{" "}
            <span className="font-medium">Payouts</span> to request a withdrawal.
          </p>
        </Card>
      )}

      {/* Recent Transactions */}
      <Card padding={false}>
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Transactions</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {recentTransactions.length === 0 ? (
            <p className="text-sm text-gray-400 px-6 py-8 text-center">No transactions yet</p>
          ) : (
            recentTransactions.map((tx) => (
              <div key={tx._id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors">
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tx.type === "credit"
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-red-50 text-red-500"
                  }`}
                >
                  {tx.type === "credit" ? (
                    <RiArrowDownLine className="text-base" />
                  ) : (
                    <RiArrowUpLine className="text-base" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{tx.description}</p>
                  <p className="text-xs text-gray-400">
                    {tx.source} · {formatDate(tx.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${
                      tx.type === "credit" ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {tx.type === "credit" ? "+" : "-"}₹{(tx.amount ?? 0).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-400">
                    Bal: ₹{(tx.balanceAfter ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
