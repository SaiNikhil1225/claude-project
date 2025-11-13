import React from 'react';
import { X, Box, DollarSign, Calendar, Users, List } from 'lucide-react';
import type { Package } from '../../types/Package';
import StatusBadge from '../StatusBadge/StatusBadge';

interface ViewPackageDialogProps {
  isOpen: boolean;
  onClose: () => void;
  packageData: Package | null;
}

const ViewPackageDialog: React.FC<ViewPackageDialogProps> = ({ isOpen, onClose, packageData }) => {
  if (!isOpen || !packageData) return null;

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
                <Box className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{packageData.planName}</h2>
                <p className="text-sm text-gray-500">Package Details</p>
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
            {/* Plan Type */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Box className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Plan Type</p>
                <div className="mt-1">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    packageData.planType === 'Monthly'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}>
                    {packageData.planType}
                  </span>
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <DollarSign className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Price</p>
                <p className="text-base text-gray-800 font-semibold">
                  ${packageData.price.toLocaleString()}
                  <span className="text-sm text-gray-500 font-normal">
                    /{packageData.planType === 'Monthly' ? 'mo' : 'yr'}
                  </span>
                </p>
              </div>
            </div>

            {/* Total Subscribers */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Users className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Total Subscribers</p>
                <p className="text-base text-gray-800">{packageData.totalSubscribers}</p>
              </div>
            </div>

            {/* Features */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <List className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500 mb-2">Features</p>
                <ul className="space-y-2">
                  {packageData.features && packageData.features.length > 0 ? (
                    packageData.features.map((feature, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="text-indigo-600 mt-1">•</span>
                        <span className="text-base text-gray-800">{feature}</span>
                      </li>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 italic">No features listed</p>
                  )}
                </ul>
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
                  {new Date(packageData.createdDate).toLocaleDateString('en-US', {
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
                <Box className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Status</p>
                <StatusBadge status={packageData.status} />
              </div>
            </div>

            {/* ID */}
            <div className="flex items-start space-x-3 pt-4 border-t border-gray-200">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Package ID</p>
                <p className="text-base text-gray-800 font-mono">{packageData.id}</p>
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

export default ViewPackageDialog;
