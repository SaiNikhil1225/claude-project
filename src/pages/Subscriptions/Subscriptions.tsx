import React, { useState, useMemo, useEffect } from 'react';
import { DollarSign, Users, UserCheck, UserX } from 'lucide-react';
import PageHeader from '../../components/PageHeader/PageHeader';
import SimpleStatsCard from '../../components/SimpleStatsCard/SimpleStatsCard';
import SearchBar from '../../components/SearchBar/SearchBar';
import DropdownFilter from '../../components/DropdownFilter/DropdownFilter';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import Pagination from '../../components/Pagination/Pagination';
import EmptyState from '../../components/EmptyState/EmptyState';
import type { Subscription } from '../../types/Subscription';
import { useDebounce } from '../../hooks/useDebounce';

// Interface for transaction data from API
interface TransactionAPI {
  id: string;
  customerName: string;
  plan: string;
  paymentMethod: string;
  amount: number;
  createdDate: string;
  status: string;
}

const Subscriptions: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedSubscriptions, setSelectedSubscriptions] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState('all');
  const [subscriptionsList, setSubscriptionsList] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const subscriptions = subscriptionsList;

  // Load subscriptions data from API
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // Fetch transactions from API
        const response = await fetch('/api/transactions');
        const transactions = await response.json();

        // Convert transactions to subscription format for compatibility
        const subscriptionsFromTransactions: Subscription[] = transactions.map((t: TransactionAPI) => ({
          id: t.id,
          companyName: t.customerName,
          plan: t.plan || 'Basic Plan',
          billingCycle: 'Monthly',
          paymentMethod: t.paymentMethod,
          amount: t.amount,
          createdOn: t.createdDate,
          expiredOn: new Date(new Date(t.createdDate).setFullYear(new Date(t.createdDate).getFullYear() + 1)).toISOString().split('T')[0],
          status: t.status,
        }));

        setSubscriptionsList(subscriptionsFromTransactions);
      } catch (error) {
        console.error('Failed to load subscriptions:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // Debounce search query for better performance
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Calculate stats
  const stats = useMemo(() => {
    const totalTransaction = subscriptions.reduce((sum, s) => sum + s.amount, 0);
    const totalSubscribers = subscriptions.length;
    const activeSubscribers = subscriptions.filter((s) => s.status === 'Paid').length;
    const expiredSubscribers = subscriptions.filter((s) => s.status === 'Unpaid').length;

    return { totalTransaction, totalSubscribers, activeSubscribers, expiredSubscribers };
  }, [subscriptions]);

  // Filter subscriptions
  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((subscription) => {
      const matchesSearch =
        subscription.companyName.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        subscription.plan.toLowerCase().includes(debouncedSearchQuery.toLowerCase());

      const matchesPlan = selectedPlan === 'all' || subscription.plan === selectedPlan;
      const matchesStatus = selectedStatus === 'all' || subscription.status === selectedStatus;

      // Date range filtering
      let matchesDateRange = true;
      if (dateRange !== 'all') {
        const subscriptionDate = new Date(subscription.createdOn);
        const today = new Date();
        const daysAgo = parseInt(dateRange);
        const filterDate = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        matchesDateRange = subscriptionDate >= filterDate;
      }

      return matchesSearch && matchesPlan && matchesStatus && matchesDateRange;
    });
  }, [subscriptions, debouncedSearchQuery, selectedPlan, selectedStatus, dateRange]);

  // Sort subscriptions
  const sortedSubscriptions = useMemo(() => {
    const sorted = [...filteredSubscriptions];

    if (sortBy === 'name') {
      sorted.sort((a, b) => a.companyName.localeCompare(b.companyName));
    } else if (sortBy === 'date') {
      sorted.sort((a, b) => new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime());
    }

    return sorted;
  }, [filteredSubscriptions, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedSubscriptions.length / rowsPerPage);
  const paginatedSubscriptions = sortedSubscriptions.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Handle select all
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedSubscriptions(paginatedSubscriptions.map((s) => s.id));
    } else {
      setSelectedSubscriptions([]);
    }
  };

  // Handle individual select
  const handleSelectSubscription = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedSubscriptions([...selectedSubscriptions, id]);
    } else {
      setSelectedSubscriptions(selectedSubscriptions.filter((sid) => sid !== id));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <PageHeader
        title="Subscriptions"
        subtitle="Manage your subscriptions"
        showReload={true}
        showCollapse={true}
        showAddButton={false}
        onReload={() => console.log('Reload')}
        onCollapse={() => console.log('Collapse')}
      />

      <div className="p-6 max-w-full overflow-x-hidden">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <SimpleStatsCard
            title="Total Transaction"
            value={`$${stats.totalTransaction.toLocaleString()}`}
            icon={DollarSign}
            bgColor="bg-green-100"
            iconColor="text-green-600"
          />
          <SimpleStatsCard
            title="Total Subscribers"
            value={stats.totalSubscribers}
            icon={Users}
            bgColor="bg-blue-100"
            iconColor="text-blue-600"
          />
          <SimpleStatsCard
            title="Active Subscribers"
            value={stats.activeSubscribers}
            icon={UserCheck}
            bgColor="bg-indigo-100"
            iconColor="text-indigo-600"
          />
          <SimpleStatsCard
            title="Expired Subscribers"
            value={stats.expiredSubscribers}
            icon={UserX}
            bgColor="bg-red-100"
            iconColor="text-red-600"
          />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search subscriptions..."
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
              label="Plan"
              value={selectedPlan}
              options={[
                { value: 'all', label: 'All Plans' },
                { value: 'Starter Plan', label: 'Starter Plan' },
                { value: 'Professional Plan', label: 'Professional Plan' },
                { value: 'Business Plan', label: 'Business Plan' },
                { value: 'Enterprise Plan', label: 'Enterprise Plan' },
              ]}
              onChange={setSelectedPlan}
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
              label="Sort By"
              value={sortBy}
              options={[
                { value: 'all', label: 'Default' },
                { value: 'amount', label: 'Amount' },
                { value: 'date', label: 'Date' },
              ]}
              onChange={setSortBy}
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={paginatedSubscriptions.length > 0 && selectedSubscriptions.length === paginatedSubscriptions.length}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Company Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Plan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Billing Cycle
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Payment Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Created On
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Expired On
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                        <p className="text-sm text-gray-500">Loading subscriptions...</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedSubscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={9}>
                      <EmptyState
                        title="No subscriptions found"
                        message="Try adjusting your search or filter criteria"
                        icon={<Users className="w-12 h-12 text-gray-400" />}
                      />
                    </td>
                  </tr>
                ) : (
                  paginatedSubscriptions.map((subscription) => (
                  <tr key={subscription.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedSubscriptions.includes(subscription.id)}
                        onChange={(e) => handleSelectSubscription(subscription.id, e.target.checked)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <span className="text-white text-xs font-bold">
                            {subscription.companyName.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-800">
                          {subscription.companyName}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">{subscription.plan}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{subscription.billingCycle}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{subscription.paymentMethod}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                      ${subscription.amount}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(subscription.createdOn).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(subscription.expiredOn).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={subscription.status} />
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={setRowsPerPage}
            totalItems={filteredSubscriptions.length}
          />
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
