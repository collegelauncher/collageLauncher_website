"use client";

import React, { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from "chart.js";
import { Line, Bar, Doughnut, Pie } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ChartsGrid = ({ chartData }) => {
  const commonOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { 
            size: 12,
            family: 'var(--font-sans)'
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 11 },
          color: '#6b7280'
        }
      },
      y: {
        beginAtZero: true,
        grid: { color: "#f3f4f6" },
        ticks: {
          font: { size: 11 },
          color: '#6b7280'
        }
      }
    }
  }), []);

  const doughnutOptions = useMemo(() => ({
    ...commonOptions,
    scales: undefined,
    cutout: '70%'
  }), [commonOptions]);

  const safeData = (data) => {
    try {
      if (!data) return { labels: ["No Data"], datasets: [{ data: [1], backgroundColor: ["#6B7280"], borderColor: "#fff", borderWidth: 2 }] };
      return data;
    } catch (e) {
      return { labels: ["No Data"], datasets: [{ data: [1], backgroundColor: ["#6B7280"], borderColor: "#fff", borderWidth: 2 }] };
    }
  };

  // Always render, even with null/undefined chartData
  const chartSafe = chartData || {
    userGrowth: { labels: [], datasets: [] },
    revenueTrend: { labels: [], datasets: [] },
    applicationStatus: { labels: ["No Data"], datasets: [{ data: [1], backgroundColor: ["#6B7280"] }] },
    leadSource: { labels: ["No Data"], datasets: [{ data: [1], backgroundColor: ["#6B7280"] }] },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* User Growth Line Chart */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
        <h3 className="text-sm font-semibold text-gray-900 mb-6 uppercase tracking-wider">
          Registration Trends
        </h3>
        <div className="h-[400px]">
          <Line 
            options={commonOptions} 
            data={safeData(chartSafe.userGrowth)} 
          />
        </div>
      </div>

      {/* Revenue Trend Bar Chart */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
        <h3 className="text-sm font-semibold text-gray-900 mb-6 uppercase tracking-wider">
          Revenue Analysis
        </h3>
        <div className="h-[400px]">
          <Bar 
            options={commonOptions} 
            data={safeData(chartSafe.revenueTrend)} 
          />
        </div>
      </div>

      {/* Application Status Doughnut */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-sm font-semibold text-gray-900 mb-6 uppercase tracking-wider">
            Application Status
          </h3>
          <div className="h-[350px]">
            <Doughnut 
              options={doughnutOptions} 
              data={safeData(chartSafe.applicationStatus)} 
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-sm font-semibold text-gray-900 mb-6 uppercase tracking-wider">
            Lead Sources
          </h3>
          <div className="h-[350px]">
            <Pie 
              options={{ ...commonOptions, scales: undefined }} 
              data={safeData(chartSafe.leadSource)} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartsGrid;
