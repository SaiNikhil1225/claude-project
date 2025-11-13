import React from 'react';
import { X, Building2, Mail, Globe, Calendar, MapPin, CreditCard } from 'lucide-react';
import type { Company } from '../../types/Company';
import StatusBadge from '../StatusBadge/StatusBadge';

interface ViewCompanyDialogProps {
  isOpen: boolean;
  onClose: () => void;
  company: Company | null;
}

const ViewCompanyDialog: React.FC<ViewCompanyDialogProps> = ({ isOpen, onClose, company }) => {
  if (!isOpen || !company) return null;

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
                <span className="text-white text-lg font-bold">
                  {company.name.substring(0, 2).toUpperCase()}
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{company.name}</h2>
                <p className="text-sm text-gray-500">Company Details</p>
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
            {/* Email */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Mail className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-base text-gray-800">{company.email}</p>
              </div>
            </div>

            {/* Account URL */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Globe className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Account URL</p>
                <a
                  href={company.accountUrl.startsWith('http') ? company.accountUrl : `https://${company.accountUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base text-indigo-600 hover:underline"
                >
                  {company.accountUrl}
                </a>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <MapPin className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Location</p>
                <p className="text-base text-gray-800">{company.location}</p>
              </div>
            </div>

            {/* Plan */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <CreditCard className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Plan</p>
                <div className="flex items-center space-x-2">
                  <p className="text-base text-gray-800">{company.plan}</p>
                  {company.planUpgrade && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                      Upgrade Available
                    </span>
                  )}
                </div>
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
                  {new Date(company.createdDate).toLocaleDateString('en-US', {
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
                <Building2 className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Status</p>
                <StatusBadge status={company.status} />
              </div>
            </div>

            {/* ID */}
            <div className="flex items-start space-x-3 pt-4 border-t border-gray-200">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Company ID</p>
                <p className="text-base text-gray-800 font-mono">{company.id}</p>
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

export default ViewCompanyDialog;
