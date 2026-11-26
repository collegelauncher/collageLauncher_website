"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Card from "@/shared/components/ui/Card";
import StatusBadge from "@/shared/components/ui/StatusBadge";

import api from "@/services/axios";

import {
  RiArrowLeftSLine,
  RiSendLine,
  RiArrowUpLine,
  RiArrowDownLine,
  RiUserLine,
  RiTimeLine,
  RiFileTextLine,
  RiMoneyRupeeCircleLine
} from "react-icons/ri";

export default function TransactionDetailPage() {
  const { transactionId } = useParams();
  const router = useRouter();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const response = await api.get(`/super-admin/transactions/${transactionId}`);
        setTransaction(response.data.data || response.data);
      } catch {
        // handled by interceptor
      } finally {
        setLoading(false);
      }
    };
    if (transactionId) fetch();
  }, [transactionId]);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  const isCredit = transaction?.type === "credit";

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
      >
        <RiArrowLeftSLine className="text-lg" />
        Back to Transactions
      </button>

      <Card className="p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Transaction Details</h2>
            <p className="text-sm text-gray-500 mt-1">Transaction #{transaction?._id || transaction?.id}</p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isCredit ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
            {isCredit ? <RiArrowUpLine className="text-lg" /> : <RiArrowDownLine className="text-lg" />}
            <span className="text-sm font-bold uppercase">{transaction?.type}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-500 mb-1">Amount</p>
            <p className={`text-2xl font-black ${isCredit ? "text-emerald-600" : "text-red-600"}`}>
              {isCredit ? "+" : "-"}₹{(transaction?.amount ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-500 mb-1">Balance After</p>
            <p className="text-2xl font-black text-gray-900">
              ₹{(transaction?.balanceAfter ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-500 mb-1">Date</p>
            <p className="text-lg font-bold text-gray-900">
              {transaction?.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : "-"}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
            <RiUserLine className="text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-gray-500">User</p>
              <p className="text-sm font-semibold text-gray-900">{transaction?.user?.name || transaction?.userId?.name || "N/A"}</p>
              <p className="text-xs text-gray-500">{transaction?.user?.email || transaction?.userId?.email || "-"}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
            <RiFileTextLine className="text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-gray-500">Source</p>
              <p className="text-sm font-semibold text-gray-900 capitalize">
                {(transaction?.source || "-").replace(/_/g, " ")}
              </p>
            </div>
          </div>

          {transaction?.description && (
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
              <RiTimeLine className="text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-gray-500">Description</p>
                <p className="text-sm text-gray-700">{transaction.description}</p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
