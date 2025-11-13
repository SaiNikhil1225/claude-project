export interface PurchaseTransaction {
  id: string;
  invoiceId: string;
  customerName: string;
  customerLogo?: string;
  email: string;
  createdDate: string;
  amount: number;
  paymentMethod: 'Credit Card' | 'PayPal' | 'Bank Transfer' | 'Stripe';
  status: 'Paid' | 'Unpaid';
}

export interface TransactionStats {
  totalTransactions: number;
  totalRevenue: number;
  paidTransactions: number;
  unpaidTransactions: number;
}
