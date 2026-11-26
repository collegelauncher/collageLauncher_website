"use client";

import React, { useMemo } from "react";
import Card from "@/shared/components/ui/Card";
import {
  RiDatabase2Line,
  RiServerLine,
  RiHardDrive2Line,
  RiGlobalLine,
  RiCheckboxCircleFill,
  RiErrorWarningFill,
  RiInformationFill
} from "react-icons/ri";

const HealthMonitor = ({ health }) => {
  const sections = useMemo(() => {
    if (!health) return [];
    
    return [
      {
        name: "Database",
        status: health.database?.status ?? 'unknown',
        icon: RiDatabase2Line,
        metrics: [
          { label: "Response", value: `${health.database?.responseTime ?? 0}ms` },
          { label: "Connections", value: health.database?.connections ?? 0 }
        ],
        color: "blue"
      },
      {
        name: "Main Server",
        status: health.server?.status ?? 'unknown',
        icon: RiServerLine,
        metrics: [
          { label: "CPU", value: `${health.server?.cpuUsage ?? 0}%` },
          { label: "Memory", value: `${health.server?.memoryUsage ?? 0}%` }
        ],
        color: "purple"
      },
      {
        name: "API Status",
        status: health.api?.status ?? 'unknown',
        icon: RiGlobalLine,
        metrics: [
          { label: "Requests", value: `${health.api?.requestsPerMinute ?? 0}/m` },
          { label: "Latency", value: `${health.api?.responseTime ?? 0}ms` }
        ],
        color: "emerald"
      },
      {
        name: "Storage",
        status: health.storage?.status ?? 'unknown',
        icon: RiHardDrive2Line,
        metrics: [
          { label: "Usage", value: `${health.storage?.usage ?? 0}%` },
          { label: "Total", value: health.storage?.totalSpace ?? 'N/A' }
        ],
        color: "amber"
      }
    ];
  }, [health]);

  if (!health) return null;

  const getStatusConfig = (status) => {
    switch (status) {
      case 'healthy':
        return {
          icon: RiCheckboxCircleFill,
          colorClass: 'text-emerald-500 bg-emerald-50',
          borderClass: 'border-emerald-200'
        };
      case 'warning':
        return {
          icon: RiErrorWarningFill,
          colorClass: 'text-amber-500 bg-amber-50',
          borderClass: 'border-amber-200'
        };
      case 'critical':
        return {
          icon: RiErrorWarningFill,
          colorClass: 'text-rose-500 bg-rose-50',
          borderClass: 'border-rose-200'
        };
      default:
        return {
          icon: RiInformationFill,
          colorClass: 'text-gray-400 bg-gray-50',
          borderClass: 'border-gray-200'
        };
    }
  };

  const colorGradients = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600'
  };

  const bgGradients = {
    blue: 'from-blue-50 to-blue-100/50',
    purple: 'from-purple-50 to-purple-100/50',
    emerald: 'from-emerald-50 to-emerald-100/50',
    amber: 'from-amber-50 to-amber-100/50'
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
        System Health Monitor
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {sections.map((section, i) => {
          const statusConfig = getStatusConfig(section.status);
          const StatusIcon = statusConfig.icon;

          return (
            <div
              key={i}
              className="
                bg-white rounded-xl border border-gray-200 p-5
                hover:shadow-md hover:border-gray-300
                transition-all duration-200
              "
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl bg-gradient-to-br ${bgGradients[section.color]}`}>
                    <section.icon className={`text-xl bg-clip-text text-transparent bg-gradient-to-r ${colorGradients[section.color]}`} />
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{section.name}</span>
                </div>
                <div className={`p-1 rounded-full ${statusConfig.colorClass}`}>
                  <StatusIcon className="text-lg" />
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-2">
                {section.metrics.map((metric, j) => (
                  <div key={j} className="bg-gray-50/50 p-2.5 rounded-lg border border-gray-100">
                    <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">
                      {metric.label}
                    </p>
                    <p className="text-lg font-black text-gray-900">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HealthMonitor;
