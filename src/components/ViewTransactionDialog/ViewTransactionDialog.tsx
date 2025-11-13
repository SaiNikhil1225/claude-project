import React from 'react';
import { X, Receipt, User, Mail, Calendar, DollarSign, CreditCard, CheckCircle, XCircle } from 'lucide-react';
import type { Transaction } from '../../types/Transaction';

interface ViewTransactionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
}

const ViewTransactionDialog: React.FC<ViewTransactionDialogProps> = ({ isOpen, onClose, transaction }) => {
  if (!isOpen || !transaction) return null;

  // Format currency with $ symbol
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Get payment method color
  const getPaymentMethodColor = (method: string): string => {
    switch (method) {
      case 'Credit Card':
        return 'bg-blue-100 text-blue-700';
      case 'PayPal':
        return 'bg-indigo-100 text-indigo-700';
      case 'Bank Transfer':
        return 'bg-purple-100 text-purple-700';
      case 'Stripe':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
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
                <Receipt className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{transaction.invoiceId}</h2>
                <p className="text-sm text-gray-500">Transaction Details</p>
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
            {/* Customer Name */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <User className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Customer Name</p>
                <p className="text-base text-gray-800">{transaction.customerName}</p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Mail className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-base text-gray-800">{transaction.email}</p>
              </div>
            </div>

            {/* Created Date */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <Calendar className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Transaction Date</p>
                <p className="text-base text-gray-800">
                  {new Date(transaction.createdDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            {/* Amount */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <DollarSign className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Amount</p>
                <p className="text-2xl font-bold text-gray-800 font-mono">
                  {formatCurrency(transaction.amount)}
                </p>
              </div>
            </div>

            {/* Payment Method */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                <CreditCard className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Payment Method</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getPaymentMethodColor(transaction.paymentMethod)}`}>
                  {transaction.paymentMethod}
                </span>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-start space-x-3">
              <div className="mt-1">
                {transaction.status === 'Paid' ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Status</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                  transaction.status === 'Paid'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {transaction.status}
                </span>
              </div>
            </div>

            {/* Transaction ID */}
            <div className="flex items-start space-x-3 pt-4 border-t border-gray-200">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Transaction ID</p>
                <p className="text-base text-gray-800 font-mono">{transaction.id}</p>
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

export default ViewTransactionDialog;
