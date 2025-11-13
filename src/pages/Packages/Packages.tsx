import React, { useState, useMemo, useEffect } from 'react';
import { Box, CheckCircle, XCircle, DollarSign, Users, Eye, Edit, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import PageHeader from '../../components/PageHeader/PageHeader';
import SimpleStatsCard from '../../components/SimpleStatsCard/SimpleStatsCard';
import SearchBar from '../../components/SearchBar/SearchBar';
import DropdownFilter from '../../components/DropdownFilter/DropdownFilter';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import Pagination from '../../components/Pagination/Pagination';
import EmptyState from '../../components/EmptyState/EmptyState';
import AddPackageDialog, { type PackageFormData } from '../../components/AddPackageDialog/AddPackageDialog';
import ViewPackageDialog from '../../components/ViewPackageDialog/ViewPackageDialog';
import EditPackageDialog from '../../components/EditPackageDialog/EditPackageDialog';
import { packagesAPI } from '../../services/packagesAPI';
import type { Package } from '../../types/Package';
import { useDebounce } from '../../hooks/useDebounce';

const Packages: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlanType, setSelectedPlanType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedPackages, setSelectedPackages] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [packagesList, setPackagesList] = useState<Package[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const packages = packagesList;

  // Fetch packages from API on component mount
  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      setIsLoading(true);
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 300));
      const data = await packagesAPI.getPackages();
      setPackagesList(data);
    } catch (error) {
      console.error('Failed to fetch packages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Debounce search query for better performance
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Calculate stats
  const stats = useMemo(() => {
    const totalPlans = packages.length;
    const activePlans = packages.filter((p) => p.status === 'Active').length;
    const inactivePlans = packages.filter((p) => p.status === 'Inactive').length;
    const planTypes = packages.filter((p) => p.planType === 'Monthly').length;

    return { totalPlans, activePlans, inactivePlans, planTypes };
  }, [packages]);

  // Filter packages
  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      const matchesSearch =
        pkg.planName.toLowerCase().includes(debouncedSearchQuery.toLowerCase());

      const matchesPlanType = selectedPlanType === 'all' || pkg.planType === selectedPlanType;
      const matchesStatus = selectedStatus === 'all' || pkg.status === selectedStatus;

      // Date range filtering
      let matchesDateRange = true;
      if (dateRange !== 'all') {
        const packageDate = new Date(pkg.createdDate);
        const today = new Date();
        const daysAgo = parseInt(dateRange);
        const filterDate = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        matchesDateRange = packageDate >= filterDate;
      }

      return matchesSearch && matchesPlanType && matchesStatus && matchesDateRange;
    });
  }, [packages, debouncedSearchQuery, selectedPlanType, selectedStatus, dateRange]);

  // Sort packages
  const sortedPackages = useMemo(() => {
    const sorted = [...filteredPackages];

    if (sortBy === 'name') {
      sorted.sort((a, b) => a.planName.localeCompare(b.planName));
    } else if (sortBy === 'date') {
      sorted.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
    }

    return sorted;
  }, [filteredPackages, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedPackages.length / rowsPerPage);
  const paginatedPackages = sortedPackages.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Handle select all
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPackages(paginatedPackages.map((p) => p.id));
    } else {
      setSelectedPackages([]);
    }
  };

  // Handle individual select
  const handleSelectPackage = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedPackages([...selectedPackages, id]);
    } else {
      setSelectedPackages(selectedPackages.filter((pid) => pid !== id));
    }
  };

  // Handle add package
  const handleAddPackage = async (formData: PackageFormData) => {
    try {
      // Call API to add package
      await packagesAPI.addPackage({
        planName: formData.planName,
        planType: formData.planType,
        price: formData.price,
        features: formData.features,
        status: formData.status,
        totalSubscribers: 0, // Default to 0 for new packages
      });

      // Fetch updated packages list from server
      await fetchPackages();

      // Reset to first page to show the new package
      setCurrentPage(1);
    } catch (error) {
      console.error('Failed to add package:', error);
      alert('Failed to add package. Please try again.');
    }
  };

  // Handle view package
  const handleViewPackage = (pkg: Package) => {
    setSelectedPackage(pkg);
    setIsViewDialogOpen(true);
  };

  // Handle edit package
  const handleEditPackage = (pkg: Package) => {
    setSelectedPackage(pkg);
    setIsEditDialogOpen(true);
  };

  // Handle update package
  const handleUpdatePackage = async (id: string, formData: Omit<Package, 'id' | 'createdDate'>) => {
    try {
      await packagesAPI.updatePackage(id, formData);
      await fetchPackages();
    } catch (error) {
      console.error('Failed to update package:', error);
      alert('Failed to update package. Please try again.');
    }
  };

  // Handle delete package
  const handleDeletePackage = async (pkg: Package) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete "${pkg.planName}"? This action cannot be undone.`,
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
        await packagesAPI.deletePackage(pkg.id);
        await fetchPackages();

        // Reset to first page if current page becomes empty
        const newTotalPages = Math.ceil((filteredPackages.length - 1) / rowsPerPage);
        if (currentPage > newTotalPages && newTotalPages > 0) {
          setCurrentPage(newTotalPages);
        }

        // Show success message
        await Swal.fire({
          title: 'Deleted!',
          text: `${pkg.planName} has been deleted successfully.`,
          icon: 'success',
          confirmButtonColor: '#6366f1',
          timer: 2000,
        });
      } catch (error) {
        console.error('Failed to delete package:', error);
        await Swal.fire({
          title: 'Error!',
          text: 'Failed to delete package. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <PageHeader
        title="Packages"
        subtitle="Manage your packages"
        showReload={true}
        showCollapse={true}
        showAddButton={true}
        addButtonText="Add Package"
        onReload={() => fetchPackages()}
        onCollapse={() => console.log('Collapse')}
        onAdd={() => setIsDialogOpen(true)}
      />

      <div className="p-6 max-w-full overflow-x-hidden">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <SimpleStatsCard
            title="Total Plans"
            value={stats.totalPlans}
            icon={Box}
            bgColor="bg-indigo-100"
            iconColor="text-indigo-600"
          />
          <SimpleStatsCard
            title="Active Plans"
            value={stats.activePlans}
            icon={CheckCircle}
            bgColor="bg-green-100"
            iconColor="text-green-600"
          />
          <SimpleStatsCard
            title="Inactive Plans"
            value={stats.inactivePlans}
            icon={XCircle}
            bgColor="bg-red-100"
            iconColor="text-red-600"
          />
          <SimpleStatsCard
            title="Monthly Plans"
            value={stats.planTypes}
            icon={DollarSign}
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
              placeholder="Search packages..."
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
              label="Plan Type"
              value={selectedPlanType}
              options={[
                { value: 'all', label: 'All Types' },
                { value: 'Monthly', label: 'Monthly' },
                { value: 'Yearly', label: 'Yearly' },
              ]}
              onChange={setSelectedPlanType}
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
                      checked={paginatedPackages.length > 0 && selectedPackages.length === paginatedPackages.length}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Plan Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Plan Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Total Subscribers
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
                        <p className="text-sm text-gray-500">Loading packages...</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedPackages.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <EmptyState
                        title="No packages found"
                        message="Try adjusting your search or filter criteria"
                        icon={<Box className="w-12 h-12 text-gray-400" />}
                      />
                    </td>
                  </tr>
                ) : (
                  paginatedPackages.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedPackages.includes(pkg.id)}
                        onChange={(e) => handleSelectPackage(pkg.id, e.target.checked)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <Box className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm font-medium text-gray-800">{pkg.planName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        pkg.planType === 'Monthly'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}>
                        {pkg.planType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                      ${pkg.price.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-800">{pkg.totalSubscribers}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(pkg.createdDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={pkg.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleViewPackage(pkg)}
                          className="p-1 hover:bg-gray-100 rounded transition"
                          title="View"
                        >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleEditPackage(pkg)}
                          className="p-1 hover:bg-gray-100 rounded transition"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleDeletePackage(pkg)}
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
            totalItems={filteredPackages.length}
          />
        </div>
      </div>

      {/* Add Package Dialog */}
      <AddPackageDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleAddPackage}
      />

      {/* View Package Dialog */}
      <ViewPackageDialog
        isOpen={isViewDialogOpen}
        onClose={() => setIsViewDialogOpen(false)}
        packageData={selectedPackage}
      />

      {/* Edit Package Dialog */}
      <EditPackageDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSubmit={handleUpdatePackage}
        packageData={selectedPackage}
      />
    </div>
  );
};

export default Packages;
