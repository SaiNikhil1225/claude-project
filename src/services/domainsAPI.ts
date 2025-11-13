import type { Domain } from '../types/Domain';

export const domainsAPI = {
  // Fetch all domains from the server
  async getDomains(): Promise<Domain[]> {
    try {
      const response = await fetch('/api/domains');
      if (!response.ok) {
        throw new Error('Failed to fetch domains');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching domains:', error);
      throw error;
    }
  },

  // Add a new domain to the server
  async addDomain(domain: Omit<Domain, 'id' | 'createdDate'>): Promise<Domain> {
    try {
      const response = await fetch('/api/domains', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(domain),
      });

      if (!response.ok) {
        throw new Error('Failed to add domain');
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding domain:', error);
      throw error;
    }
  },

  // Update an existing domain
  async updateDomain(id: string, domain: Omit<Domain, 'id' | 'createdDate'>): Promise<Domain> {
    try {
      const response = await fetch(`/api/domains/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(domain),
      });

      if (!response.ok) {
        throw new Error('Failed to update domain');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating domain:', error);
      throw error;
    }
  },

  // Update domain status (for approval workflow)
  async updateStatus(id: string, status: 'Approved' | 'Rejected'): Promise<Domain> {
    try {
      const response = await fetch(`/api/domains/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update domain status');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating domain status:', error);
      throw error;
    }
  },

  // Delete a domain
  async deleteDomain(id: string): Promise<void> {
    try {
      const response = await fetch(`/api/domains/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete domain');
      }
    } catch (error) {
      console.error('Error deleting domain:', error);
      throw error;
    }
  },
};
