import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Package } from '../../types/Package';

interface EditPackageDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (id: string, packageData: Omit<Package, 'id' | 'createdDate'>) => void;
  packageData: Package | null;
}

const EditPackageDialog: React.FC<EditPackageDialogProps> = ({ isOpen, onClose, onSubmit, packageData }) => {
  const [formData, setFormData] = useState({
    planName: '',
    planType: 'Monthly' as 'Monthly' | 'Yearly',
    price: 0,
    features: [] as string[],
    status: 'Active' as 'Active' | 'Inactive',
    totalSubscribers: 0,
  });

  const [featuresText, setFeaturesText] = useState('');
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  // Update form when package changes
  useEffect(() => {
    if (packageData) {
      setFormData({
        planName: packageData.planName,
        planType: packageData.planType,
        price: packageData.price,
        features: packageData.features || [],
        status: packageData.status,
        totalSubscribers: packageData.totalSubscribers,
      });
      // Convert features array to comma-separated string
      setFeaturesText((packageData.features || []).join(', '));
    }
  }, [packageData]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<string, string>> = {};

    if (!formData.planName.trim()) {
      newErrors.planName = 'Plan name is required';
    }

    if (formData.price <= 0) {
      newErrors.price = 'Price must be greater than 0';
    }

    if (!featuresText.trim()) {
      newErrors.featuresText = 'At least one feature is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Convert features text to array
    const featuresArray = featuresText
      .split(',')
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    const submitData = {
      ...formData,
      features: featuresArray,
    };

    if (validateForm() && packageData) {
      onSubmit(packageData.id, submitData);
      handleClose();
    }
  };

  const handleClose = () => {
    setErrors({});
    onClose();
  };

  const handleChange = (field: keyof typeof formData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFeaturesChange = (value: string) => {
    setFeaturesText(value);
    if (errors.featuresText) {
      setErrors(prev => ({ ...prev, featuresText: undefined }));
    }
  };

  if (!isOpen || !packageData) return null;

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
            <h2 className="text-2xl font-bold text-gray-800">Edit Package</h2>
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
              {/* Plan Name */}
              <div>
                <label htmlFor="planName" className="block text-sm font-medium text-gray-700 mb-1">
                  Plan Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="planName"
                  value={formData.planName}
                  onChange={(e) => handleChange('planName', e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    errors.planName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter plan name"
                />
                {errors.planName && (
                  <p className="mt-1 text-sm text-red-600">{errors.planName}</p>
                )}
              </div>

              {/* Plan Type and Price in a row */}
              <div className="grid grid-cols-2 gap-4">
                {/* Plan Type */}
                <div>
                  <label htmlFor="planType" className="block text-sm font-medium text-gray-700 mb-1">
                    Plan Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="planType"
                    value={formData.planType}
                    onChange={(e) => handleChange('planType', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                    Price ($) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    id="price"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => handleChange('price', parseFloat(e.target.value) || 0)}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      errors.price ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="0.00"
                  />
                  {errors.price && (
                    <p className="mt-1 text-sm text-red-600">{errors.price}</p>
                  )}
                </div>
              </div>

              {/* Features */}
              <div>
                <label htmlFor="features" className="block text-sm font-medium text-gray-700 mb-1">
                  Features (comma separated) <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="features"
                  value={featuresText}
                  onChange={(e) => handleFeaturesChange(e.target.value)}
                  rows={4}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    errors.featuresText ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 10 Users, 50GB Storage, Email Support"
                />
                {errors.featuresText && (
                  <p className="mt-1 text-sm text-red-600">{errors.featuresText}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">Separate each feature with a comma</p>
              </div>

              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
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
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditPackageDialog;
