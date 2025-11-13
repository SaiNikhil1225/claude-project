import React from 'react';
import { X, Globe, Link, Calendar, Building2, Package } from 'lucide-react';
import type { Domain } from '../../types/Domain';

interface ViewDomainDialogProps {
  isOpen: boolean;
  onClose: () => void;
  domainData: Domain | null;
}

const ViewDomainDialog: React.FC<ViewDomainDialogProps> = ({ isOpen, onClose, domainData }) => {
  if (!isOpen || !domainData) return null;

  const getStatusBadge = (status: string) => {
    const statusColors = {
      Approved: 'bg-green-100 text-green-700',
      Pending: 'bg-yellow-100 text-yellow-700',
      Rejected: 'bg-red-100 text-red-700',
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusColors[status as keyof typeof statusColors]}`}>
        {status}
      </span>
    );
  };

  const getAvatarUrl = (companyName: string, companyLogo?: string) => {
    if (companyLogo) {
      return companyLogo;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(companyName)}&background=6366f1&color=fff&size=128`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 transform transition-all">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{domainData.companyName}</h2>
                <p className="text-sm text-gray-500">Domain Details</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="space-y-4">
            {/* Company Logo */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Building2 className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500 mb-2">Company Logo</p>
                <img
                  src={getAvatarUrl(domainData.companyName, domainData.companyLogo)}
                  alt={domainData.companyName}
                  className="w-16 h-16 rounded-lg"
                  onError={(e) => {
                    e.currentTarget.src = getAvatarUrl(domainData.companyName);
                  }}
                />
              </div>
            </div>

            {/* Company Name */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Building2 className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Company Name</p>
                <p className="text-base text-gray-800 font-medium">{domainData.companyName}</p>
              </div>
            </div>

            {/* Domain URL */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Link className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Domain URL</p>
                <p className="text-base text-gray-800 font-mono">{domainData.domainUrl}</p>
              </div>
            </div>

            {/* Plan */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Package className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Plan</p>
                <p className="text-base text-gray-800">{domainData.plan}</p>
              </div>
            </div>

            {/* Created Date */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Calendar className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Created Date</p>
                <p className="text-base text-gray-800">
                  {new Date(domainData.createdDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Globe className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Status</p>
                {getStatusBadge(domainData.status)}
              </div>
            </div>

            {/* ID */}
            <div className="flex items-start space-x-3 pt-4 border-t border-gray-200">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Domain ID</p>
                <p className="text-base text-gray-800 font-mono">{domainData.id}</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewDomainDialog;
