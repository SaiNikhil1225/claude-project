import React, { useState, useMemo, useEffect } from 'react';
import { Building2, CheckCircle, XCircle, MapPin, Eye, Edit, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import PageHeader from '../../components/PageHeader/PageHeader';
import SimpleStatsCard from '../../components/SimpleStatsCard/SimpleStatsCard';
import SearchBar from '../../components/SearchBar/SearchBar';
import DropdownFilter from '../../components/DropdownFilter/DropdownFilter';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import Pagination from '../../components/Pagination/Pagination';
import EmptyState from '../../components/EmptyState/EmptyState';
import AddCompanyDialog, { type CompanyFormData } from '../../components/AddCompanyDialog/AddCompanyDialog';
import ViewCompanyDialog from '../../components/ViewCompanyDialog/ViewCompanyDialog';
import EditCompanyDialog from '../../components/EditCompanyDialog/EditCompanyDialog';
import { companiesAPI } from '../../services/companiesAPI';
import type { Company } from '../../types/Company';
import { useDebounce } from '../../hooks/useDebounce';

const Companies: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [companiesList, setCompaniesList] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const companies = companiesList;

  // Fetch companies from API on component mount
  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setIsLoading(true);
      const data = await companiesAPI.getCompanies();
      setCompaniesList(data);
    } catch (error) {
      console.error('Failed to fetch companies:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Debounce search query for better performance
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Calculate stats
  const stats = useMemo(() => {
    const total = companies.length;
    const active = companies.filter((c) => c.status === 'Active').length;
    const inactive = companies.filter((c) => c.status === 'Inactive').length;
    const locations = new Set(companies.map((c) => c.location)).size;

    return { total, active, inactive, locations };
  }, [companies]);

  // Filter companies
  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const matchesSearch =
        company.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        company.email.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        company.accountUrl.toLowerCase().includes(debouncedSearchQuery.toLowerCase());

      const matchesPlan = selectedPlan === 'all' || company.plan === selectedPlan;
      const matchesStatus = selectedStatus === 'all' || company.status === selectedStatus;

      // Date range filtering
      let matchesDateRange = true;
      if (dateRange !== 'all') {
        const companyDate = new Date(company.createdDate);
        const today = new Date();
        const daysAgo = parseInt(dateRange);
        const filterDate = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        matchesDateRange = companyDate >= filterDate;
      }

      return matchesSearch && matchesPlan && matchesStatus && matchesDateRange;
    });
  }, [companies, debouncedSearchQuery, selectedPlan, selectedStatus, dateRange]);

  // Sort companies
  const sortedCompanies = useMemo(() => {
    const sorted = [...filteredCompanies];

    if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'date') {
      sorted.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
    }

    return sorted;
  }, [filteredCompanies, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedCompanies.length / rowsPerPage);
  const paginatedCompanies = sortedCompanies.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Handle select all
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCompanies(paginatedCompanies.map((c) => c.id));
    } else {
      setSelectedCompanies([]);
    }
  };

  // Handle individual select
  const handleSelectCompany = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedCompanies([...selectedCompanies, id]);
    } else {
      setSelectedCompanies(selectedCompanies.filter((cid) => cid !== id));
    }
  };

  // Handle add company
  const handleAddCompany = async (formData: CompanyFormData) => {
    try {
      // Call API to add company to JSON file
      await companiesAPI.addCompany({
        name: formData.name,
        email: formData.email,
        accountUrl: formData.accountUrl,
        plan: formData.plan,
        status: formData.status,
        location: formData.location,
      });

      // Fetch updated companies list from server
      await fetchCompanies();

      // Reset to first page to show the new company
      setCurrentPage(1);
    } catch (error) {
      console.error('Failed to add company:', error);
      alert('Failed to add company. Please try again.');
    }
  };

  // Handle view company
  const handleViewCompany = (company: Company) => {
    setSelectedCompany(company);
    setIsViewDialogOpen(true);
  };

  // Handle edit company
  const handleEditCompany = (company: Company) => {
    setSelectedCompany(company);
    setIsEditDialogOpen(true);
  };

  // Handle update company
  const handleUpdateCompany = async (id: string, formData: Omit<Company, 'id' | 'createdDate'>) => {
    try {
      await companiesAPI.updateCompany(id, formData);
      await fetchCompanies();
    } catch (error) {
      console.error('Failed to update company:', error);
      alert('Failed to update company. Please try again.');
    }
  };

  // Handle delete company
  const handleDeleteCompany = async (company: Company) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete "${company.name}"? This action cannot be undone.`,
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
        await companiesAPI.deleteCompany(company.id);
        await fetchCompanies();

        // Reset to first page if current page becomes empty
        const newTotalPages = Math.ceil((filteredCompanies.length - 1) / rowsPerPage);
        if (currentPage > newTotalPages && newTotalPages > 0) {
          setCurrentPage(newTotalPages);
        }

        // Show success message
        await Swal.fire({
          title: 'Deleted!',
          text: `${company.name} has been deleted successfully.`,
          icon: 'success',
          confirmButtonColor: '#6366f1',
          timer: 2000,
        });
      } catch (error) {
        console.error('Failed to delete company:', error);
        await Swal.fire({
          title: 'Error!',
          text: 'Failed to delete company. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <PageHeader
        title="Companies"
        subtitle="Manage your companies"
        showReload={true}
        showCollapse={true}
        showAddButton={true}
        addButtonText="Add Company"
        onReload={() => console.log('Reload')}
        onCollapse={() => console.log('Collapse')}
        onAdd={() => setIsDialogOpen(true)}
      />

      <div className="p-6 max-w-full overflow-x-hidden">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <SimpleStatsCard
            title="Total Companies"
            value={stats.total}
            icon={Building2}
            bgColor="bg-indigo-100"
            iconColor="text-indigo-600"
          />
          <SimpleStatsCard
            title="Active Companies"
            value={stats.active}
            icon={CheckCircle}
            bgColor="bg-green-100"
            iconColor="text-green-600"
          />
          <SimpleStatsCard
            title="Inactive Companies"
            value={stats.inactive}
            icon={XCircle}
            bgColor="bg-red-100"
            iconColor="text-red-600"
          />
          <SimpleStatsCard
            title="Company Locations"
            value={stats.locations}
            icon={MapPin}
            bgColor="bg-purple-100"
            iconColor="text-purple-600"
          />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search companies..."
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
                { value: 'Monthly', label: 'Monthly' },
                { value: 'Yearly', label: 'Yearly' },
              ]}
              onChange={setSelectedPlan}
            />

            <DropdownFilter
              label="Status"
              value={selectedStatus}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' },
              ]}
              onChange={setSelectedStatus}
            />

            <DropdownFilter
              label="Sort By"
              value={sortBy}
              options={[
                { value: 'all', label: 'Default' },
                { value: 'name', label: 'Name' },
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
                      checked={paginatedCompanies.length > 0 && selectedCompanies.length === paginatedCompanies.length}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Company Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Account URL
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
                    <td colSpan={8} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                        <p className="text-sm text-gray-500">Loading companies...</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedCompanies.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <EmptyState
                        title="No companies found"
                        message="Try adjusting your search or filter criteria"
                        icon={<Building2 className="w-12 h-12 text-gray-400" />}
                      />
                    </td>
                  </tr>
                ) : (
                  paginatedCompanies.map((company) => (
                  <tr key={company.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedCompanies.includes(company.id)}
                        onChange={(e) => handleSelectCompany(company.id, e.target.checked)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <span className="text-white text-xs font-bold">
                            {company.name.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-800">{company.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{company.email}</td>
                    <td className="px-6 py-4 text-sm text-indigo-600 hover:underline cursor-pointer">
                      {company.accountUrl}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-800">{company.plan}</span>
                        {company.planUpgrade && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                            Upgrade
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(company.createdDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={company.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleViewCompany(company)}
                          className="p-1 hover:bg-gray-100 rounded transition"
                          title="View"
                        >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleEditCompany(company)}
                          className="p-1 hover:bg-gray-100 rounded transition"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleDeleteCompany(company)}
                          className="p-1 hover:bg-gray-100 rounded transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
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
            totalItems={filteredCompanies.length}
          />
        </div>
      </div>

      {/* Add Company Dialog */}
      <AddCompanyDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleAddCompany}
      />

      {/* View Company Dialog */}
      <ViewCompanyDialog
        isOpen={isViewDialogOpen}
        onClose={() => setIsViewDialogOpen(false)}
        company={selectedCompany}
      />

      {/* Edit Company Dialog */}
      <EditCompanyDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSubmit={handleUpdateCompany}
        company={selectedCompany}
      />
    </div>
  );
};

export default Companies;
