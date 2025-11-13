import React, { useState } from 'react';
import { X } from 'lucide-react';

interface AddDomainDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (domainData: DomainFormData) => void;
}

export interface DomainFormData {
  companyName: string;
  companyLogo?: string;
  domainUrl: string;
  plan: string;
  status: 'Approved' | 'Pending' | 'Rejected';
}

const AddDomainDialog: React.FC<AddDomainDialogProps> = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState<DomainFormData>({
    companyName: '',
    companyLogo: '',
    domainUrl: '',
    plan: '',
    status: 'Pending',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof DomainFormData, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof DomainFormData, string>> = {};

    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    if (!formData.domainUrl.trim()) {
      newErrors.domainUrl = 'Domain URL is required';
    } else if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.domainUrl)) {
      newErrors.domainUrl = 'Please enter a valid domain URL (e.g., example.app.com)';
    }

    if (!formData.plan.trim()) {
      newErrors.plan = 'Plan is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
      handleClose();
    }
  };

  const handleClose = () => {
    setFormData({
      companyName: '',
      companyLogo: '',
      domainUrl: '',
      plan: '',
      status: 'Pending',
    });
    setErrors({});
    onClose();
  };

  const handleChange = (field: keyof DomainFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleClose}
      />

      {/* Dialog */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 transform transition-all">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Add New Domain</h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              {/* Company Name */}
              <div>
                <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-1">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => handleChange('companyName', e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    errors.companyName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter company name"
                />
                {errors.companyName && (
                  <p className="mt-1 text-sm text-red-600">{errors.companyName}</p>
                )}
              </div>

              {/* Company Logo (optional) */}
              <div>
                <label htmlFor="companyLogo" className="block text-sm font-medium text-gray-700 mb-1">
                  Company Logo URL (Optional)
                </label>
                <input
                  type="text"
                  id="companyLogo"
                  value={formData.companyLogo}
                  onChange={(e) => handleChange('companyLogo', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="https://example.com/logo.png"
                />
                <p className="mt-1 text-xs text-gray-500">If not provided, a default avatar will be used</p>
              </div>

              {/* Domain URL */}
              <div>
                <label htmlFor="domainUrl" className="block text-sm font-medium text-gray-700 mb-1">
                  Domain URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="domainUrl"
                  value={formData.domainUrl}
                  onChange={(e) => handleChange('domainUrl', e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    errors.domainUrl ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="example.app.com"
                />
                {errors.domainUrl && (
                  <p className="mt-1 text-sm text-red-600">{errors.domainUrl}</p>
                )}
              </div>

              {/* Plan */}
              <div>
                <label htmlFor="plan" className="block text-sm font-medium text-gray-700 mb-1">
                  Plan <span className="text-red-500">*</span>
                </label>
                <select
                  id="plan"
                  value={formData.plan}
                  onChange={(e) => handleChange('plan', e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    errors.plan ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select a plan</option>
                  <option value="Starter Plan">Starter Plan</option>
                  <option value="Business Plan">Business Plan</option>
                  <option value="Professional Plan">Professional Plan</option>
                  <option value="Enterprise Plan">Enterprise Plan</option>
                </select>
                {errors.plan && (
                  <p className="mt-1 text-sm text-red-600">{errors.plan}</p>
                )}
              </div>

              {/* Status Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Note:</span> New domains are automatically set to "Pending" status and require approval.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                Add Domain
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddDomainDialog;
