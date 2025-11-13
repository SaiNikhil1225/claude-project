import React from 'react';
import { RotateCcw, ChevronUp, Plus } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  showReload?: boolean;
  showCollapse?: boolean;
  showAddButton?: boolean;
  addButtonText?: string;
  onReload?: () => void;
  onCollapse?: () => void;
  onAdd?: () => void;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  showReload = false,
  showCollapse = false,
  showAddButton = false,
  addButtonText = 'Add',
  onReload,
  onCollapse,
  onAdd,
}) => {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
          <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
        </div>
        <div className="flex items-center space-x-3">
          {showReload && (
            <button
              onClick={onReload}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
              title="Reload"
            >
              <RotateCcw className="w-5 h-5 text-gray-600" />
            </button>
          )}
          {showCollapse && (
            <button
              onClick={onCollapse}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
              title="Collapse"
            >
              <ChevronUp className="w-5 h-5 text-gray-600" />
            </button>
          )}
          {showAddButton && (
            <button
              onClick={onAdd}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              <Plus className="w-5 h-5" />
              <span>{addButtonText}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageHeader;
