export interface Transaction {
  id: string;
  invoiceId: string;
  customerName: string;
  email: string;
  plan?: string; // Package/plan name that the transaction is for
  createdDate: string;
  amount: number;
  paymentMethod: 'Credit Card' | 'PayPal' | 'Bank Transfer' | 'Stripe';
  status: 'Paid' | 'Unpaid';
}

export interface TransactionStats {
  totalTransactions: number;
  totalRevenue: number;
  paidCount: number;
  unpaidCount: number;
}
