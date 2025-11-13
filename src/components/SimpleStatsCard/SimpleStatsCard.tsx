import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface SimpleStatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  bgColor: string;
  iconColor: string;
}

const SimpleStatsCard: React.FC<SimpleStatsCardProps> = ({
  title,
  value,
  icon: Icon,
  bgColor,
  iconColor,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-800">{typeof value === 'number' ? value.toLocaleString() : value}</h3>
        </div>
        <div className={`${bgColor} p-3 rounded-lg`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
};

export default SimpleStatsCard;
