import React, { useState, useMemo, useEffect } from 'react';
import { Receipt, DollarSign, CheckCircle, XCircle, Eye, Download } from 'lucide-react';
import PageHeader from '../../components/PageHeader/PageHeader';
import SimpleStatsCard from '../../components/SimpleStatsCard/SimpleStatsCard';
import SearchBar from '../../components/SearchBar/SearchBar';
import DropdownFilter from '../../components/DropdownFilter/DropdownFilter';
import Pagination from '../../components/Pagination/Pagination';
import EmptyState from '../../components/EmptyState/EmptyState';
import ViewTransactionDialog from '../../components/ViewTransactionDialog/ViewTransactionDialog';
import { transactionsAPI } from '../../services/transactionsAPI';
import type { Transaction } from '../../types/Transaction';
import { useDebounce } from '../../hooks/useDebounce';

const PurchaseTransaction: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [transactionsList, setTransactionsList] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch transactions from API on component mount
  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setIsLoading(true);
      const data = await transactionsAPI.getTransactions();
      setTransactionsList(data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Debounce search query for better performance
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Calculate stats
  const stats = useMemo(() => {
    const totalTransactions = transactionsList.length;
    const totalRevenue = transactionsList.reduce((sum, t) => sum + t.amount, 0);
    const paidCount = transactionsList.filter((t) => t.status === 'Paid').length;
    const unpaidCount = transactionsList.filter((t) => t.status === 'Unpaid').length;

    return { totalTransactions, totalRevenue, paidCount, unpaidCount };
  }, [transactionsList]);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactionsList.filter((transaction) => {
      const matchesSearch =
        transaction.customerName.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        transaction.invoiceId.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        transaction.email.toLowerCase().includes(debouncedSearchQuery.toLowerCase());

      const matchesPaymentMethod =
        selectedPaymentMethod === 'all' || transaction.paymentMethod === selectedPaymentMethod;
      const matchesStatus = selectedStatus === 'all' || transaction.status === selectedStatus;

      // Date range filtering
      let matchesDateRange = true;
      if (dateRange !== 'all') {
        const transactionDate = new Date(transaction.createdDate);
        const today = new Date();
        const daysAgo = parseInt(dateRange);
        const filterDate = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        matchesDateRange = transactionDate >= filterDate;
      }

      return matchesSearch && matchesPaymentMethod && matchesStatus && matchesDateRange;
    });
  }, [transactionsList, debouncedSearchQuery, selectedPaymentMethod, selectedStatus, dateRange]);

  // Sort transactions
  const sortedTransactions = useMemo(() => {
    const sorted = [...filteredTransactions];

    if (sortBy === 'date') {
      sorted.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
    } else if (sortBy === 'amount') {
      sorted.sort((a, b) => b.amount - a.amount);
    } else if (sortBy === 'customer') {
      sorted.sort((a, b) => a.customerName.localeCompare(b.customerName));
    }

    return sorted;
  }, [filteredTransactions, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedTransactions.length / rowsPerPage);
  const paginatedTransactions = sortedTransactions.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Handle view transaction
  const handleViewTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsViewDialogOpen(true);
  };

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

  // Export to CSV
  const handleExportCSV = () => {
    // Create CSV header
    const headers = ['Invoice ID', 'Customer Name', 'Email', 'Date', 'Amount', 'Payment Method', 'Status'];

    // Create CSV rows
    const rows = sortedTransactions.map((transaction) => [
      transaction.invoiceId,
      transaction.customerName,
      transaction.email,
      new Date(transaction.createdDate).toLocaleDateString('en-US'),
      transaction.amount.toString(),
      transaction.paymentMethod,
      transaction.status,
    ]);

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `transactions_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <PageHeader
        title="Purchase Transactions"
        subtitle="Manage your transactions"
        showReload={true}
        showCollapse={true}
        showAddButton={false}
        onReload={fetchTransactions}
        onCollapse={() => console.log('Collapse')}
      />

      <div className="p-6 max-w-full overflow-x-hidden">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <SimpleStatsCard
            title="Total Transactions"
            value={stats.totalTransactions}
            icon={Receipt}
            bgColor="bg-indigo-100"
            iconColor="text-indigo-600"
          />
          <SimpleStatsCard
            title="Total Revenue"
            value={formatCurrency(stats.totalRevenue)}
            icon={DollarSign}
            bgColor="bg-green-100"
            iconColor="text-green-600"
          />
          <SimpleStatsCard
            title="Paid"
            value={stats.paidCount}
            icon={CheckCircle}
            bgColor="bg-blue-100"
            iconColor="text-blue-600"
          />
          <SimpleStatsCard
            title="Unpaid"
            value={stats.unpaidCount}
            icon={XCircle}
            bgColor="bg-orange-100"
            iconColor="text-orange-600"
          />
        </div>

        {/* Filters and Controls */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search transactions..."
            />

            <DropdownFilter
              label="Payment Method"
              value={selectedPaymentMethod}
              options={[
                { value: 'all', label: 'All Methods' },
                { value: 'Credit Card', label: 'Credit Card' },
                { value: 'PayPal', label: 'PayPal' },
                { value: 'Bank Transfer', label: 'Bank Transfer' },
                { value: 'Stripe', label: 'Stripe' },
              ]}
              onChange={setSelectedPaymentMethod}
            />

            <DropdownFilter
              label="Status"
              value={selectedStatus}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'Paid', label: 'Paid' },
                { value: 'Unpaid', label: 'Unpaid' },
              ]}
              onChange={setSelectedStatus}
            />

            <DropdownFilter
              label="Date Range"
              value={dateRange}
              options={[
                { value: 'all', label: 'All Time' },
                { value: '7', label: 'Last 7 days' },
                { value: '30', label: 'Last 30 days' },
                { value: '90', label: 'Last 90 days' },
              ]}
              onChange={setDateRange}
            />

            <DropdownFilter
              label="Sort By"
              value={sortBy}
              options={[
                { value: 'date', label: 'Date (newest)' },
                { value: 'amount', label: 'Amount (high-low)' },
                { value: 'customer', label: 'Customer (A-Z)' },
              ]}
              onChange={setSortBy}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Export</label>
              <button
                onClick={handleExportCSV}
                disabled={sortedTransactions.length === 0}
                className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>CSV</span>
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Invoice ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Payment Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                        <p className="text-sm text-gray-500">Loading transactions...</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <EmptyState
                        title="No transactions found"
                        message="Try adjusting your search or filter criteria"
                        icon={<Receipt className="w-12 h-12 text-gray-400" />}
                      />
                    </td>
                  </tr>
                ) : (
                  paginatedTransactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-gray-800">
                          {transaction.invoiceId}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(transaction.customerName)}&background=6366f1&color=fff&bold=true`}
                            alt={transaction.customerName}
                            className="w-8 h-8 rounded-full"
                          />
                          <span className="text-sm font-medium text-gray-800">
                            {transaction.customerName}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{transaction.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(transaction.createdDate).toLocaleDateString('en-US')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-sm font-semibold text-gray-800 font-mono">
                          {formatCurrency(transaction.amount)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getPaymentMethodColor(
                            transaction.paymentMethod
                          )}`}
                        >
                          {transaction.paymentMethod}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            transaction.status === 'Paid'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleViewTransaction(transaction)}
                          className="p-1 hover:bg-gray-100 rounded transition"
                          title="View"
                        >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={setRowsPerPage}
            totalItems={filteredTransactions.length}
          />
        </div>
      </div>

      {/* View Transaction Dialog */}
      <ViewTransactionDialog
        isOpen={isViewDialogOpen}
        onClose={() => setIsViewDialogOpen(false)}
        transaction={selectedTransaction}
      />
    </div>
  );
};

export default PurchaseTransaction;
