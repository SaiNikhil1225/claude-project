export interface Company {
  id: string;
  name: string;
  logo: string;
  plan: 'Basic' | 'Premium' | 'Advanced' | 'Enterprise';
  planType: 'Monthly' | 'Yearly';
  userCount: number;
  registeredDate: string;
  expiryDate?: string;
}

export interface Transaction {
  id: string;
  companyId: string;
  companyName: string;
  companyLogo: string;
  transactionId: string;
  plan: 'Basic' | 'Premium' | 'Advanced' | 'Enterprise';
  amount: number;
  date: string;
}

export interface Revenue {
  month: string;
  amount: number;
}

export interface PlanStats {
  name: string;
  percentage: number;
  color: string;
}

export interface StatsCardData {
  title: string;
  value: number;
  trend: number;
  isPositive: boolean;
  sparklineData: number[];
}

export interface WeeklyCompanyData {
  day: string;
  count: number;
}

export interface MenuItem {
  name: string;
  icon: string;
  active: boolean;
  path: string;
}
