export interface Package {
  id: string;
  planName: string;
  planType: 'Monthly' | 'Yearly';
  totalSubscribers: number;
  price: number;
  createdDate: string;
  status: 'Active' | 'Inactive';
  features?: string[];
}

export interface PackageStats {
  totalPlans: number;
  activePlans: number;
  inactivePlans: number;
  planTypes: number;
}
