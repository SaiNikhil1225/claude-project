import React from 'react';

interface StatusBadgeProps {
  status: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStatusClasses = () => {
    const normalizedStatus = status.toLowerCase();

    switch (normalizedStatus) {
      case 'active':
      case 'paid':
      case 'approved':
        return 'bg-green-100 text-green-700';
      case 'inactive':
      case 'unpaid':
        return 'bg-red-100 text-red-600';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClasses()}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
