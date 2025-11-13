import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import StatsCard from '../components/StatsCard/StatsCard';
import BarChart from '../components/BarChart/BarChart';
import RevenueChart from '../components/RevenueChart/RevenueChart';
import PieChart from '../components/PieChart/PieChart';
import StatsPieChart from '../components/StatsPieChart/StatsPieChart';
import DataTable from '../components/DataTable/DataTable';
import {
  getDashboardStats,
  getRecentTransactions,
  getRecentCompanies,
  getExpiredCompanies,
  getRevenueData,
  getPlanStats,
  getWeeklyCompanyData,
  getTodayTransactionCount,
  getNewCompaniesThisWeek,
  getPackageTypeStats,
  getDomainStatusStats,
} from '../services/dashboardAPI';
import type { StatsCardData, Transaction, Company, Revenue, PlanStats, WeeklyCompanyData } from '../types/dashboard.types';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [statsData, setStatsData] = useState<StatsCardData[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [expiredCompanies, setExpiredCompanies] = useState<(Company & { expiredDate: string })[]>([]);
  const [revenueData, setRevenueData] = useState<Revenue[]>([]);
  const [planStats, setPlanStats] = useState<PlanStats[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyCompanyData[]>([]);
  const [todayTransactions, setTodayTransactions] = useState(0);
  const [newCompaniesThisWeek, setNewCompaniesThisWeek] = useState(0);
  const [packageTypeStats, setPackageTypeStats] = useState<PlanStats[]>([]);
  const [domainStatusStats, setDomainStatusStats] = useState<PlanStats[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [
        stats,
        txns,
        comps,
        expired,
        revenue,
        plans,
        weekly,
        todayCount,
        weeklyCount,
        pkgStats,
        domStats,
      ] = await Promise.all([
        getDashboardStats(),
        getRecentTransactions(),
        getRecentCompanies(),
        getExpiredCompanies(),
        getRevenueData(),
        getPlanStats(),
        getWeeklyCompanyData(),
        getTodayTransactionCount(),
        getNewCompaniesThisWeek(),
        getPackageTypeStats(),
        getDomainStatusStats(),
      ]);

      setStatsData(stats);
      setTransactions(txns);
      setCompanies(comps);
      setExpiredCompanies(expired);
      setRevenueData(revenue);
      setPlanStats(plans);
      setWeeklyData(weekly);
      setTodayTransactions(todayCount);
      setNewCompaniesThisWeek(weeklyCount);
      setPackageTypeStats(pkgStats);
      setDomainStatusStats(domStats);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen overflow-x-hidden">
      {/* Welcome Section */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome, {user?.name || 'Admin'}</h1>
        <p className="text-gray-600">
          You have {todayTransactions} {todayTransactions === 1 ? 'order' : 'orders'} today
        </p>
        <div className="mt-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <p className="text-lg font-semibold">Welcome back, {user?.name || 'Admin'}!</p>
          <p className="text-sm opacity-90 mt-1">
            You have {newCompaniesThisWeek} new {newCompaniesThisWeek === 1 ? 'company' : 'companies'} registered this week
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {statsData.map((stat, index) => (
          <StatsCard key={index} data={stat} />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-1 flex">
          <BarChart data={weeklyData} />
        </div>
        <div className="lg:col-span-1 flex">
          <RevenueChart data={revenueData} />
        </div>
        <div className="lg:col-span-1 flex">
          <PieChart data={planStats} />
        </div>
      </div>

      {/* Packages and Domains Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <StatsPieChart data={packageTypeStats} title="Package Type Distribution" onViewAll={() => navigate('/packages')} />
        <StatsPieChart data={domainStatusStats} title="Domain Status Distribution" onViewAll={() => navigate('/domain')} />
      </div>

      {/* Tables Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <DataTable title="Recent Transactions" type="transactions" data={transactions} onViewAll={() => navigate('/transactions')} />
        <DataTable title="Recently Registered Companies" type="companies" data={companies} onViewAll={() => navigate('/companies')} />
      </div>

      {/* Expired Plans Table */}
      <div className="mb-6">
        <DataTable title="Recent Plan Expired" type="expired" data={expiredCompanies} onViewAll={() => navigate('/subscriptions')} />
      </div>
    </div>
  );
};

export default Dashboard;
