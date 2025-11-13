import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { StatsCardData } from '../../types/dashboard.types';

interface StatsCardProps {
  data: StatsCardData;
}

const StatsCard: React.FC<StatsCardProps> = ({ data }) => {
  const { title, value, trend, isPositive, sparklineData } = data;

  // Calculate sparkline path
  const maxValue = Math.max(...sparklineData);
  const height = 40;
  const width = 100;
  const points = sparklineData.map((val, i) => {
    const x = (i / (sparklineData.length - 1)) * width;
    const y = height - (val / maxValue) * height;
    return `${x},${y}`;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-800">
            {title.includes('Earnings') ? `$${value.toLocaleString()}` : value.toLocaleString()}
          </h3>
        </div>
        <div
          className={`flex items-center space-x-1 px-2 py-1 rounded-full ${
            isPositive ? 'bg-green-100' : 'bg-red-100'
          }`}
        >
          {isPositive ? (
            <TrendingUp className="w-4 h-4 text-green-600" />
          ) : (
            <TrendingDown className="w-4 h-4 text-red-600" />
          )}
          <span className={`text-xs font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {trend}%
          </span>
        </div>
      </div>

      {/* Sparkline */}
      <div className="mt-4">
        <svg width={width} height={height} className="w-full">
          <polyline
            points={points.join(' ')}
            fill="none"
            stroke={isPositive ? '#10b981' : '#ef4444'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

export default StatsCard;
