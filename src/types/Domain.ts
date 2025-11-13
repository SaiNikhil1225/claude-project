export interface Domain {
  id: string;
  companyName: string;
  companyLogo?: string;
  domainUrl: string;
  plan: string;
  createdDate: string;
  status: 'Approved' | 'Pending' | 'Rejected';
}

export interface DomainStats {
  totalDomains: number;
  approvedDomains: number;
  pendingDomains: number;
  rejectedDomains: number;
}
