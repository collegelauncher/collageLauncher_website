"use client";

import { useState } from "react";
import { useAgentReferralLink } from "../hooks/useAgent";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import { RiLoader4Line, RiLinksLine, RiFileCopyLine, RiCheckLine } from "react-icons/ri";

export default function AgentReferralPage() {
  const { data, isLoading } = useAgentReferralLink();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (data?.referralLink) {
      navigator.clipboard.writeText(data.referralLink).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  const { referralCode, referralLink, stats } = data || {};

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Referral Link</h1>
        <p className="text-sm text-gray-500 mt-1">Share your unique link to refer students</p>
      </div>

      {/* Referral Card */}
      <Card className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
            <RiLinksLine className="text-xl text-primary-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Referral Code</p>
            <p className="text-lg font-bold text-gray-900 font-mono">{referralCode || "—"}</p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 block">Your Referral Link</label>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
              <p className="text-sm text-gray-600 truncate">{referralLink || "—"}</p>
            </div>
            <Button
              variant={copied ? "soft" : "primary"}
              onClick={handleCopy}
              className="shrink-0"
            >
              {copied ? (
                <>
                  <RiCheckLine /> Copied!
                </>
              ) : (
                <>
                  <RiFileCopyLine /> Copy
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Registrations", value: stats.totalRegistrations, color: "bg-primary-50 text-primary-700" },
            { label: "Total Conversions", value: stats.totalConversions, color: "bg-emerald-50 text-emerald-700" },
            { label: "Conversion Rate", value: `${stats.conversionRate ?? 0}%`, color: "bg-amber-50 text-amber-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-2xl font-bold">{s.value ?? 0}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <Card className="bg-blue-50 border-blue-100">
        <p className="text-sm text-blue-700 font-medium">How it works</p>
        <p className="text-sm text-blue-600 mt-1">
          Share your unique referral link with prospective students. When they register using your link, they are
          automatically tracked under your account. You earn a commission when their application gets approved.
        </p>
      </Card>
    </div>
  );
}
