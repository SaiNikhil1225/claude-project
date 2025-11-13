import type { Company } from '../types/Company';

export const companiesAPI = {
  // Fetch all companies from the server
  async getCompanies(): Promise<Company[]> {
    try {
      const response = await fetch('/api/companies');
      if (!response.ok) {
        throw new Error('Failed to fetch companies');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching companies:', error);
      throw error;
    }
  },

  // Add a new company to the server
  async addCompany(company: Omit<Company, 'id' | 'createdDate'>): Promise<Company> {
    try {
      const response = await fetch('/api/companies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(company),
      });

      if (!response.ok) {
        throw new Error('Failed to add company');
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding company:', error);
      throw error;
    }
  },

  // Update an existing company
  async updateCompany(id: string, company: Omit<Company, 'id' | 'createdDate'>): Promise<Company> {
    try {
      const response = await fetch(`/api/companies/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(company),
      });

      if (!response.ok) {
        throw new Error('Failed to update company');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating company:', error);
      throw error;
    }
  },

  // Delete a company
  async deleteCompany(id: string): Promise<void> {
    try {
      const response = await fetch(`/api/companies/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete company');
      }
    } catch (error) {
      console.error('Error deleting company:', error);
      throw error;
    }
  },
};
