"use client";

import React from "react";
import { useUserStats } from "../hooks/useUser";
import Card from "@/shared/components/ui/Card";
import {
  RiGroupLine,
  RiUserStarLine,
  RiUserFollowLine,
  RiShieldUserLine,
  RiArrowUpLine,
  RiArrowDownLine
} from "react-icons/ri";

const UserStats = () => {
  const { data: stats, isLoading } = useUserStats();

  if (isLoading || !stats) return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
      {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-lg"></div>)}
    </div>
  );

  const cards = [
    {
      title: "Total Users",
      value: stats.total || 0,
      icon: RiGroupLine,
      color: "blue",
      description: "Total registered platform members"
    },
    {
      title: "Active Users",
      value: stats.active || 0,
      icon: RiUserFollowLine,
      color: "green",
      description: "Users with active status"
    },
    {
      title: "Inactive Users",
      value: stats.inactive || 0,
      icon: RiShieldUserLine,
      color: "red",
      description: "Pending or deactivated accounts"
    }
  ];

  const colorMap = {
    blue: "text-blue-600 bg-blue-50",
    green: "text-green-600 bg-green-50",
    red: "text-red-600 bg-red-50"
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card, i) => (
        <Card key={i} className="p-4 border-gray-100 shadow-none hover:shadow-sm transition-all bg-white border">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase  mb-1">{card.title}</p>
              <h3 className="text-2xl font-black text-gray-900 leading-none">{(card.value).toLocaleString()}</h3>
              <p className="text-sm text-gray-400 font-medium mt-2 italic">{card.description}</p>
            </div>
            <div className={`p-2.5 rounded-xl ${colorMap[card.color]}`}>
              <card.icon className="text-2xl" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default UserStats;
