import type { Transaction } from '../types/Transaction';

export const transactionsAPI = {
  // Fetch all transactions from the server (read-only)
  async getTransactions(): Promise<Transaction[]> {
    try {
      const response = await fetch('/api/transactions');
      if (!response.ok) {
        throw new Error('Failed to fetch transactions');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  },
};
