export interface Subscription {
  id: string;
  companyName: string;
  plan: string;
  billingCycle: string;
  paymentMethod: string;
  amount: number;
  createdOn: string;
  expiredOn: string;
  status: "Paid" | "Unpaid";
}
