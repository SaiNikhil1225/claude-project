export interface Company {
  id: string;
  name: string;
  email: string;
  accountUrl: string;
  plan: 'Monthly' | 'Yearly';
  planUpgrade?: boolean;
  createdDate: string;
  status: 'Active' | 'Inactive';
  location: string;
  logo?: string;
}
