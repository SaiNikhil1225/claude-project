import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import type { TooltipItem } from 'chart.js';
import type { PlanStats } from '../../types/dashboard.types';

ChartJS.register(ArcElement, Tooltip, Legend);

interface PieChartProps {
  data: PlanStats[];
}

const PieChart: React.FC<PieChartProps> = ({ data }) => {
  const chartData = {
    labels: data.map((d) => d.name),
    datasets: [
      {
        data: data.map((d) => d.percentage),
        backgroundColor: data.map((d) => d.color),
        borderWidth: 0,
        cutout: '65%',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#1f2937',
        padding: 12,
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#374151',
        borderWidth: 1,
        callbacks: {
          label: function (context: TooltipItem<'doughnut'>) {
            return `${context.label}: ${context.parsed}%`;
          },
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 h-full flex flex-col">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Plans</h3>
      <div style={{ height: '200px' }} className="mb-6">
        <Doughnut data={chartData} options={options} />
      </div>
      <div className="space-y-3">
        {data.map((plan) => (
          <div key={plan.name} className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: plan.color }}
              ></div>
              <span className="text-sm text-gray-600">{plan.name}</span>
            </div>
            <span className="text-sm font-semibold text-gray-800">{plan.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PieChart;
