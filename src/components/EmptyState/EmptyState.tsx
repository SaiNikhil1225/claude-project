import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No data found',
  message = 'Try adjusting your filters or search query',
  icon,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6">
      <div className="p-4 bg-gray-100 rounded-full mb-4">
        {icon || <Inbox className="w-12 h-12 text-gray-400" />}
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-600 text-center mb-6 max-w-sm">{message}</p>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
