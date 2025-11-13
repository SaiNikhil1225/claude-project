import React from 'react';
import { ArrowRight, Box } from 'lucide-react';
import type { Transaction, Company } from '../../types/dashboard.types';
import type { Package } from '../../types/Package';
import type { Domain } from '../../types/Domain';

interface DataTableProps {
  title: string;
  type: 'transactions' | 'companies' | 'expired' | 'packages' | 'domains';
  data: Transaction[] | Company[] | Package[] | Domain[];
  onViewAll?: () => void;
}

const DataTable: React.FC<DataTableProps> = ({ title, type, data, onViewAll }) => {
  const renderTransactionRow = (transaction: Transaction) => (
    <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-4 px-4">
        <div className="flex items-center space-x-3">
          <img
            src={transaction.companyLogo}
            alt={transaction.companyName}
            className="w-10 h-10 rounded-full"
          />
          <span className="font-medium text-gray-800">{transaction.companyName}</span>
        </div>
      </td>
      <td className="py-4 px-4 text-gray-600">{transaction.transactionId}</td>
      <td className="py-4 px-4">
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            transaction.plan === 'Enterprise'
              ? 'bg-purple-100 text-purple-700'
              : transaction.plan === 'Premium'
              ? 'bg-blue-100 text-blue-700'
              : transaction.plan === 'Advanced'
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-100 text-gray-700'
          }`}
        >
          {transaction.plan}
        </span>
      </td>
      <td className="py-4 px-4 font-semibold text-gray-800">${transaction.amount.toFixed(2)}</td>
      <td className="py-4 px-4 text-gray-600">{transaction.date}</td>
    </tr>
  );

  const renderCompanyRow = (company: Company) => (
    <tr key={company.id} className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-4 px-4">
        <div className="flex items-center space-x-3">
          <img src={company.logo} alt={company.name} className="w-10 h-10 rounded-full" />
          <span className="font-medium text-gray-800">{company.name}</span>
        </div>
      </td>
      <td className="py-4 px-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
          {company.planType}
        </span>
      </td>
      <td className="py-4 px-4 text-gray-600">{company.userCount} users</td>
      <td className="py-4 px-4 text-gray-600">{company.registeredDate}</td>
    </tr>
  );

  const renderExpiredRow = (company: Company) => (
    <tr key={company.id} className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-4 px-4">
        <div className="flex items-center space-x-3">
          <img src={company.logo} alt={company.name} className="w-10 h-10 rounded-full" />
          <span className="font-medium text-gray-800">{company.name}</span>
        </div>
      </td>
      <td className="py-4 px-4 text-red-600 font-medium">{company.expiryDate}</td>
      <td className="py-4 px-4">
        <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
          Send Reminder
        </button>
      </td>
    </tr>
  );

  const renderPackageRow = (pkg: Package) => (
    <tr key={pkg.id} className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-4 px-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Box className="w-5 h-5 text-white" />
          </div>
          <span className="font-medium text-gray-800">{pkg.planName}</span>
        </div>
      </td>
      <td className="py-4 px-4">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          pkg.planType === 'Monthly' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
        }`}>
          {pkg.planType}
        </span>
      </td>
      <td className="py-4 px-4 font-semibold text-gray-800">${pkg.price.toLocaleString()}</td>
      <td className="py-4 px-4 text-gray-600">{new Date(pkg.createdDate).toLocaleDateString()}</td>
    </tr>
  );

  const renderDomainRow = (domain: Domain) => (
    <tr key={domain.id} className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-4 px-4">
        <div className="flex items-center space-x-3">
          <img
            src={domain.companyLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(domain.companyName)}&background=6366f1&color=fff`}
            alt={domain.companyName}
            className="w-10 h-10 rounded-lg"
          />
          <span className="font-medium text-gray-800">{domain.companyName}</span>
        </div>
      </td>
      <td className="py-4 px-4 text-gray-800 font-mono text-sm">{domain.domainUrl}</td>
      <td className="py-4 px-4">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          domain.status === 'Approved' ? 'bg-green-100 text-green-700' :
          domain.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
          'bg-red-100 text-red-700'
        }`}>
          {domain.status}
        </span>
      </td>
      <td className="py-4 px-4 text-gray-600">{new Date(domain.createdDate).toLocaleDateString()}</td>
    </tr>
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex justify-between items-center p-6 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="flex items-center space-x-1 text-indigo-600 hover:text-indigo-700 font-medium text-sm transition"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {type === 'transactions' && (
                <>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Company
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Transaction ID
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Plan
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Amount
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Date
                  </th>
                </>
              )}
              {type === 'companies' && (
                <>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Company
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Plan Type
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    User Count
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Registered Date
                  </th>
                </>
              )}
              {type === 'expired' && (
                <>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Company
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Expired Date
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Action
                  </th>
                </>
              )}
              {type === 'packages' && (
                <>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Plan Name
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Plan Type
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Price
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Created Date
                  </th>
                </>
              )}
              {type === 'domains' && (
                <>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Company
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Domain URL
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Status
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Created Date
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {type === 'transactions' && (data as Transaction[]).map((item) => renderTransactionRow(item))}
            {type === 'companies' && (data as Company[]).map((item) => renderCompanyRow(item))}
            {type === 'expired' && (data as Company[]).map((item) => renderExpiredRow(item))}
            {type === 'packages' && (data as Package[]).map((item) => renderPackageRow(item))}
            {type === 'domains' && (data as Domain[]).map((item) => renderDomainRow(item))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
