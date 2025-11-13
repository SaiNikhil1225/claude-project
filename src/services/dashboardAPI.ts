import type { Company, Transaction, Revenue, PlanStats, StatsCardData, WeeklyCompanyData } from '../types/dashboard.types';
import type { Company as CompanyType } from '../types/Company';
import type { Subscription } from '../types/Subscription';
import type { Package } from '../types/Package';
import type { Domain } from '../types/Domain';
import type { Transaction as TransactionType } from '../types/Transaction';

// Helper function to map plan strings to expected types
const normalizePlan = (plan: string): 'Basic' | 'Premium' | 'Advanced' | 'Enterprise' => {
  const planMap: { [key: string]: 'Basic' | 'Premium' | 'Advanced' | 'Enterprise' } = {
    'Basic': 'Basic',
    'Premium': 'Premium',
    'Advanced': 'Advanced',
    'Enterprise': 'Enterprise',
    'Starter Plan': 'Basic',
    'Professional Plan': 'Premium',
    'Business Plan': 'Advanced',
    'Enterprise Plan': 'Enterprise',
  };
  return planMap[plan] || 'Basic';
};

// Calculate user count based on subscription amount
const calculateUserCount = (companyName: string, subscriptions: Subscription[]): number => {
  const subscription = subscriptions.find(sub => sub.companyName === companyName);
  if (!subscription) return 1;

  if (subscription.amount >= 2000) return Math.floor(subscription.amount / 50);
  if (subscription.amount >= 1000) return Math.floor(subscription.amount / 40);
  return Math.floor(subscription.amount / 50) || 10;
};

// Fetch all data from APIs
async function fetchAllData() {
  const [companies, transactions, packages, domains] = await Promise.all([
    fetch('/api/companies').then(res => res.json()) as Promise<CompanyType[]>,
    fetch('/api/transactions').then(res => res.json()) as Promise<TransactionType[]>,
    fetch('/api/packages').then(res => res.json()) as Promise<Package[]>,
    fetch('/api/domains').then(res => res.json()) as Promise<Domain[]>,
  ]);

  // Convert transactions to subscription format for compatibility
  const subscriptions: Subscription[] = transactions.map(t => ({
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

  return { companies, subscriptions, packages, domains, transactions };
}

// Get dashboard stats
export async function getDashboardStats(): Promise<StatsCardData[]> {
  const { companies, subscriptions } = await fetchAllData();

  const totalCompanies = companies.length;
  const activeCompanies = companies.filter(c => c.status === 'Active').length;
  const totalSubscribers = subscriptions.length;
  const totalEarnings = subscriptions.reduce((sum, sub) => sum + sub.amount, 0);

  return [
    {
      title: 'Total Companies',
      value: totalCompanies,
      trend: 12.5,
      isPositive: true,
      sparklineData: [10, 20, 15, 25, 22, 30, totalCompanies % 50],
    },
    {
      title: 'Active Companies',
      value: activeCompanies,
      trend: 8.2,
      isPositive: true,
      sparklineData: [15, 18, 20, 22, 25, 27, activeCompanies % 50],
    },
    {
      title: 'Total Subscribers',
      value: totalSubscribers,
      trend: 15.3,
      isPositive: true,
      sparklineData: [50, 60, 55, 70, 75, 80, totalSubscribers % 100],
    },
    {
      title: 'Total Earnings',
      value: totalEarnings,
      trend: 3.5,
      isPositive: true,
      sparklineData: [100, 95, 90, 85, 88, 86, (totalEarnings / 1000) % 100],
    },
  ];
}

// Get recent transactions
export async function getRecentTransactions(): Promise<Transaction[]> {
  const { subscriptions, companies } = await fetchAllData();

  return subscriptions.slice(0, 5).map((subscription, index) => ({
    id: subscription.id,
    companyId: subscription.id,
    companyName: subscription.companyName,
    companyLogo: companies.find(c => c.name === subscription.companyName)?.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(subscription.companyName)}&background=${['6366f1', '8b5cf6', 'ec4899', '10b981', 'f59e0b'][index % 5]}&color=fff`,
    transactionId: `TXN-2024-${subscription.id.padStart(3, '0')}`,
    plan: normalizePlan(subscription.plan),
    amount: subscription.amount,
    date: subscription.createdOn,
  }));
}

// Get recent companies
export async function getRecentCompanies(): Promise<Company[]> {
  const { companies, subscriptions } = await fetchAllData();

  return companies.slice(0, 5).map((company) => ({
    id: company.id,
    name: company.name,
    logo: company.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(company.name)}&background=6366f1&color=fff`,
    plan: company.plan === 'Monthly' ? 'Basic' : 'Premium',
    planType: company.plan,
    userCount: calculateUserCount(company.name, subscriptions),
    registeredDate: company.createdDate,
  }));
}

// Get expired companies
export async function getExpiredCompanies() {
  const { subscriptions, companies } = await fetchAllData();

  const expiredSubs = subscriptions.filter(sub => sub.status === 'Unpaid');

  return expiredSubs.slice(0, 3).map(sub => {
    const company = companies.find(c => c.name === sub.companyName);
    return {
      id: sub.id,
      name: sub.companyName,
      logo: company?.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(sub.companyName)}&background=ef4444&color=fff`,
      plan: normalizePlan(sub.plan),
      planType: sub.billingCycle as 'Monthly' | 'Yearly',
      userCount: calculateUserCount(sub.companyName, subscriptions),
      registeredDate: sub.createdOn,
      expiredDate: sub.expiredOn,
      expiryDate: sub.expiredOn,
    };
  });
}

// Get revenue data
export async function getRevenueData(): Promise<Revenue[]> {
  const { subscriptions } = await fetchAllData();

  const monthlyData: { [key: string]: number } = {};
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Initialize all months
  months.forEach(month => monthlyData[month] = 0);

  // Aggregate subscription amounts by month
  subscriptions.forEach(subscription => {
    const date = new Date(subscription.createdOn);
    const monthIndex = date.getMonth();
    monthlyData[months[monthIndex]] += subscription.amount;
  });

  return months.map(month => ({
    month,
    amount: monthlyData[month]
  }));
}

// Get plan stats
export async function getPlanStats(): Promise<PlanStats[]> {
  const { companies } = await fetchAllData();

  const planCounts: { [key: string]: number } = {};
  const total = companies.length;

  companies.forEach(company => {
    const plan = company.plan;
    planCounts[plan] = (planCounts[plan] || 0) + 1;
  });

  const plans = Object.keys(planCounts);
  return plans.map((plan, index) => ({
    name: plan,
    percentage: Math.round((planCounts[plan] / total) * 100),
    color: ['#6366f1', '#8b5cf6', '#ec4899', '#10b981'][index % 4]
  }));
}

// Get weekly company data
export async function getWeeklyCompanyData(): Promise<WeeklyCompanyData[]> {
  const { companies } = await fetchAllData();

  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const counts = [0, 0, 0, 0, 0, 0, 0];

  const today = new Date();
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  companies.forEach(company => {
    const createdDate = new Date(company.createdDate);
    if (createdDate >= sevenDaysAgo && createdDate <= today) {
      const dayIndex = createdDate.getDay();
      counts[dayIndex]++;
    }
  });

  return days.map((day, index) => ({
    day,
    count: counts[index]
  }));
}

// Get today's transaction count
export async function getTodayTransactionCount(): Promise<number> {
  const { subscriptions } = await fetchAllData();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return subscriptions.filter(sub => {
    const createdDate = new Date(sub.createdOn);
    createdDate.setHours(0, 0, 0, 0);
    return createdDate.getTime() === today.getTime();
  }).length;
}

// Get new companies this week
export async function getNewCompaniesThisWeek(): Promise<number> {
  const { companies } = await fetchAllData();

  const today = new Date();
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  return companies.filter(company => {
    const createdDate = new Date(company.createdDate);
    return createdDate >= sevenDaysAgo && createdDate <= today;
  }).length;
}

// Get recent packages
export async function getRecentPackages() {
  const { packages } = await fetchAllData();

  return packages.slice(0, 5);
}

// Get recent domains
export async function getRecentDomains() {
  const { domains } = await fetchAllData();

  return domains.slice(0, 5);
}

// Get package type statistics
export async function getPackageTypeStats() {
  const { packages } = await fetchAllData();

  const monthly = packages.filter(p => p.planType === 'Monthly').length;
  const yearly = packages.filter(p => p.planType === 'Yearly').length;
  const total = packages.length;

  return [
    {
      name: 'Monthly',
      percentage: total > 0 ? Math.round((monthly / total) * 100) : 0,
      color: '#3b82f6'
    },
    {
      name: 'Yearly',
      percentage: total > 0 ? Math.round((yearly / total) * 100) : 0,
      color: '#8b5cf6'
    }
  ];
}

// Get domain status statistics
export async function getDomainStatusStats() {
  const { domains } = await fetchAllData();

  const approved = domains.filter(d => d.status === 'Approved').length;
  const pending = domains.filter(d => d.status === 'Pending').length;
  const rejected = domains.filter(d => d.status === 'Rejected').length;
  const total = domains.length;

  return [
    {
      name: 'Approved',
      percentage: total > 0 ? Math.round((approved / total) * 100) : 0,
      color: '#10b981'
    },
    {
      name: 'Pending',
      percentage: total > 0 ? Math.round((pending / total) * 100) : 0,
      color: '#f59e0b'
    },
    {
      name: 'Rejected',
      percentage: total > 0 ? Math.round((rejected / total) * 100) : 0,
      color: '#ef4444'
    }
  ];
}
