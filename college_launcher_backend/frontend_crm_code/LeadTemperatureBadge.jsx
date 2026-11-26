import React from 'react';
import { RiSnowyLine, RiSunCloudyLine, RiFireLine, RiMeteorLine } from 'react-icons/ri';

const LeadTemperatureBadge = ({ score = 0 }) => {
  let config = {
    label: 'Cold',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    icon: RiSnowyLine,
  };

  if (score >= 100) {
    config = {
      label: 'Very Hot',
      color: 'text-red-600',
      bg: 'bg-red-50',
      icon: RiMeteorLine,
    };
  } else if (score >= 50) {
    config = {
      label: 'Hot',
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      icon: RiFireLine,
    };
  } else if (score >= 20) {
    config = {
      label: 'Warm',
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      icon: RiSunCloudyLine,
    };
  }

  const Icon = config.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.color}`}>
      <Icon className="text-sm" />
      <span>{config.label} ({score})</span>
    </div>
  );
};

export default LeadTemperatureBadge;
