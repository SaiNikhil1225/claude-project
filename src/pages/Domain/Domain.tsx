import React, { useState, useMemo, useEffect } from 'react';
import { Globe, CheckCircle, XCircle, Clock, Eye, Edit, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import PageHeader from '../../components/PageHeader/PageHeader';
import SimpleStatsCard from '../../components/SimpleStatsCard/SimpleStatsCard';
import SearchBar from '../../components/SearchBar/SearchBar';
import DropdownFilter from '../../components/DropdownFilter/DropdownFilter';
import Pagination from '../../components/Pagination/Pagination';
import EmptyState from '../../components/EmptyState/EmptyState';
import AddDomainDialog, { type DomainFormData } from '../../components/AddDomainDialog/AddDomainDialog';
import ViewDomainDialog from '../../components/ViewDomainDialog/ViewDomainDialog';
import EditDomainDialog from '../../components/EditDomainDialog/EditDomainDialog';
import { domainsAPI } from '../../services/domainsAPI';
import type { Domain } from '../../types/Domain';
import { useDebounce } from '../../hooks/useDebounce';

const DomainPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null);
  const [domainsList, setDomainsList] = useState<Domain[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const domains = domainsList;

  // Fetch domains from API on component mount
  useEffect(() => {
    fetchDomains();
  }, []);

  const fetchDomains = async () => {
    try {
      setIsLoading(true);
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 300));
      const data = await domainsAPI.getDomains();
      setDomainsList(data);
    } catch (error) {
      console.error('Failed to fetch domains:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Debounce search query for better performance
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Calculate stats
  const stats = useMemo(() => {
    const totalDomains = domains.length;
    const approvedDomains = domains.filter((d) => d.status === 'Approved').length;
    const pendingDomains = domains.filter((d) => d.status === 'Pending').length;
    const rejectedDomains = domains.filter((d) => d.status === 'Rejected').length;

    return { totalDomains, approvedDomains, pendingDomains, rejectedDomains };
  }, [domains]);

  // Filter domains
  const filteredDomains = useMemo(() => {
    return domains.filter((domain) => {
      const matchesSearch =
        domain.companyName.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        domain.domainUrl.toLowerCase().includes(debouncedSearchQuery.toLowerCase());

      const matchesStatus = selectedStatus === 'all' || domain.status === selectedStatus;

      // Date range filtering
      let matchesDateRange = true;
      if (dateRange !== 'all') {
        const domainDate = new Date(domain.createdDate);
        const today = new Date();
        const daysAgo = parseInt(dateRange);
        const filterDate = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        matchesDateRange = domainDate >= filterDate;
      }

      return matchesSearch && matchesStatus && matchesDateRange;
    });
  }, [domains, debouncedSearchQuery, selectedStatus, dateRange]);

  // Sort domains
  const sortedDomains = useMemo(() => {
    const sorted = [...filteredDomains];

    if (sortBy === 'name') {
      sorted.sort((a, b) => a.companyName.localeCompare(b.companyName));
    } else if (sortBy === 'date') {
      sorted.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
    }

    return sorted;
  }, [filteredDomains, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedDomains.length / rowsPerPage);
  const paginatedDomains = sortedDomains.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Handle select all
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedDomains(paginatedDomains.map((d) => d.id));
    } else {
      setSelectedDomains([]);
    }
  };

  // Handle individual select
  const handleSelectDomain = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedDomains([...selectedDomains, id]);
    } else {
      setSelectedDomains(selectedDomains.filter((did) => did !== id));
    }
  };

  // Handle add domain
  const handleAddDomain = async (formData: DomainFormData) => {
    try {
      await domainsAPI.addDomain({
        companyName: formData.companyName,
        companyLogo: formData.companyLogo,
        domainUrl: formData.domainUrl,
        plan: formData.plan,
        status: 'Pending',
      });

      await fetchDomains();
      setCurrentPage(1);

      await Swal.fire({
        title: 'Success!',
        text: 'Domain has been added and is pending approval.',
        icon: 'success',
        confirmButtonColor: '#6366f1',
        timer: 2000,
      });
    } catch (error) {
      console.error('Failed to add domain:', error);
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to add domain. Please try again.',
        icon: 'error',
        confirmButtonColor: '#ef4444',
      });
    }
  };

  // Handle view domain
  const handleViewDomain = (domain: Domain) => {
    setSelectedDomain(domain);
    setIsViewDialogOpen(true);
  };

  // Handle edit domain
  const handleEditDomain = (domain: Domain) => {
    setSelectedDomain(domain);
    setIsEditDialogOpen(true);
  };

  // Handle update domain
  const handleUpdateDomain = async (id: string, formData: Omit<Domain, 'id' | 'createdDate'>) => {
    try {
      await domainsAPI.updateDomain(id, formData);
      await fetchDomains();

      await Swal.fire({
        title: 'Updated!',
        text: 'Domain has been updated successfully.',
        icon: 'success',
        confirmButtonColor: '#6366f1',
        timer: 2000,
      });
    } catch (error) {
      console.error('Failed to update domain:', error);
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to update domain. Please try again.',
        icon: 'error',
        confirmButtonColor: '#ef4444',
      });
    }
  };

  // Handle approve domain
  const handleApproveDomain = async (domain: Domain) => {
    const result = await Swal.fire({
      title: 'Approve Domain?',
      text: `Do you want to approve "${domain.domainUrl}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, approve it',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        await domainsAPI.updateStatus(domain.id, 'Approved');
        await fetchDomains();

        await Swal.fire({
          title: 'Approved!',
          text: `${domain.domainUrl} has been approved successfully.`,
          icon: 'success',
          confirmButtonColor: '#10b981',
          timer: 2000,
        });
      } catch (error) {
        console.error('Failed to approve domain:', error);
        await Swal.fire({
          title: 'Error!',
          text: 'Failed to approve domain. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
        });
      }
    }
  };

  // Handle reject domain
  const handleRejectDomain = async (domain: Domain) => {
    const result = await Swal.fire({
      title: 'Reject Domain?',
      text: `Do you want to reject "${domain.domainUrl}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, reject it',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        await domainsAPI.updateStatus(domain.id, 'Rejected');
        await fetchDomains();

        await Swal.fire({
          title: 'Rejected!',
          text: `${domain.domainUrl} has been rejected.`,
          icon: 'success',
          confirmButtonColor: '#ef4444',
          timer: 2000,
        });
      } catch (error) {
        console.error('Failed to reject domain:', error);
        await Swal.fire({
          title: 'Error!',
          text: 'Failed to reject domain. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
        });
      }
    }
  };

  // Handle delete domain
  const handleDeleteDomain = async (domain: Domain) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete "${domain.domainUrl}"? This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, continue',
      cancelButtonText: 'No',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        await domainsAPI.deleteDomain(domain.id);
        await fetchDomains();

        const newTotalPages = Math.ceil((filteredDomains.length - 1) / rowsPerPage);
        if (currentPage > newTotalPages && newTotalPages > 0) {
          setCurrentPage(newTotalPages);
        }

        await Swal.fire({
          title: 'Deleted!',
          text: `${domain.domainUrl} has been deleted successfully.`,
          icon: 'success',
          confirmButtonColor: '#6366f1',
          timer: 2000,
        });
      } catch (error) {
        console.error('Failed to delete domain:', error);
        await Swal.fire({
          title: 'Error!',
          text: 'Failed to delete domain. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
        });
      }
    }
  };

  const getAvatarUrl = (companyName: string, companyLogo?: string) => {
    if (companyLogo) {
      return companyLogo;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(companyName)}&background=6366f1&color=fff&size=128`;
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      Approved: 'bg-green-100 text-green-700',
      Pending: 'bg-yellow-100 text-yellow-700',
      Rejected: 'bg-red-100 text-red-700',
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[status as keyof typeof statusColors]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <PageHeader
        title="Domains"
        subtitle="Manage your domains with approval workflow"
        showReload={true}
        showCollapse={true}
        showAddButton={true}
        addButtonText="Add Domain"
        onReload={() => fetchDomains()}
        onCollapse={() => console.log('Collapse')}
        onAdd={() => setIsDialogOpen(true)}
      />

      <div className="p-6 max-w-full overflow-x-hidden">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <SimpleStatsCard
            title="Total Domains"
            value={stats.totalDomains}
            icon={Globe}
            bgColor="bg-indigo-100"
            iconColor="text-indigo-600"
          />
          <SimpleStatsCard
            title="Approved"
            value={stats.approvedDomains}
            icon={CheckCircle}
            bgColor="bg-green-100"
            iconColor="text-green-600"
          />
          <SimpleStatsCard
            title="Pending"
            value={stats.pendingDomains}
            icon={Clock}
            bgColor="bg-yellow-100"
            iconColor="text-yellow-600"
          />
          <SimpleStatsCard
            title="Rejected"
            value={stats.rejectedDomains}
            icon={XCircle}
            bgColor="bg-red-100"
            iconColor="text-red-600"
          />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by company or domain..."
            />

            <DropdownFilter
              label="Status"
              value={selectedStatus}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'Approved', label: 'Approved' },
                { value: 'Pending', label: 'Pending' },
                { value: 'Rejected', label: 'Rejected' },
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
                { value: 'date', label: 'Date (Newest First)' },
                { value: 'name', label: 'Company Name (A-Z)' },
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
                      checked={paginatedDomains.length > 0 && selectedDomains.length === paginatedDomains.length}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Domain URL
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Plan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Created Date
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
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                        <p className="text-sm text-gray-500">Loading domains...</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedDomains.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        title="No domains found"
                        message="Try adjusting your search or filter criteria"
                        icon={<Globe className="w-12 h-12 text-gray-400" />}
                      />
                    </td>
                  </tr>
                ) : (
                  paginatedDomains.map((domain) => (
                  <tr key={domain.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedDomains.includes(domain.id)}
                        onChange={(e) => handleSelectDomain(domain.id, e.target.checked)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <img
                          src={getAvatarUrl(domain.companyName, domain.companyLogo)}
                          alt={domain.companyName}
                          className="w-10 h-10 rounded-lg"
                          onError={(e) => {
                            e.currentTarget.src = getAvatarUrl(domain.companyName);
                          }}
                        />
                        <span className="text-sm font-medium text-gray-800">{domain.companyName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-800 font-mono">{domain.domainUrl}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">
                      {domain.plan}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(domain.createdDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(domain.status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {domain.status === 'Pending' ? (
                          <>
                            <button
                              onClick={() => handleApproveDomain(domain)}
                              className="flex items-center space-x-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition text-xs font-medium"
                              title="Approve"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleRejectDomain(domain)}
                              className="flex items-center space-x-1 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition text-xs font-medium"
                              title="Reject"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleViewDomain(domain)}
                              className="p-1 hover:bg-gray-100 rounded transition"
                              title="View"
                            >
                              <Eye className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() => handleEditDomain(domain)}
                              className="p-1 hover:bg-gray-100 rounded transition"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() => handleDeleteDomain(domain)}
                              className="p-1 hover:bg-gray-100 rounded transition"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </>
                        )}
                      </div>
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
            totalItems={filteredDomains.length}
          />
        </div>
      </div>

      {/* Add Domain Dialog */}
      <AddDomainDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleAddDomain}
      />

      {/* View Domain Dialog */}
      <ViewDomainDialog
        isOpen={isViewDialogOpen}
        onClose={() => setIsViewDialogOpen(false)}
        domainData={selectedDomain}
      />

      {/* Edit Domain Dialog */}
      <EditDomainDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSubmit={handleUpdateDomain}
        domainData={selectedDomain}
      />
    </div>
  );
};

export default DomainPage;
