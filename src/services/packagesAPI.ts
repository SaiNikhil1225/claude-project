import type { Package } from '../types/Package';

export const packagesAPI = {
  // Fetch all packages from the server
  async getPackages(): Promise<Package[]> {
    try {
      const response = await fetch('/api/packages');
      if (!response.ok) {
        throw new Error('Failed to fetch packages');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching packages:', error);
      throw error;
    }
  },

  // Add a new package to the server
  async addPackage(packageData: Omit<Package, 'id' | 'createdDate'>): Promise<Package> {
    try {
      const response = await fetch('/api/packages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(packageData),
      });

      if (!response.ok) {
        throw new Error('Failed to add package');
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding package:', error);
      throw error;
    }
  },

  // Update an existing package
  async updatePackage(id: string, packageData: Omit<Package, 'id' | 'createdDate'>): Promise<Package> {
    try {
      const response = await fetch(`/api/packages/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(packageData),
      });

      if (!response.ok) {
        throw new Error('Failed to update package');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating package:', error);
      throw error;
    }
  },

  // Delete a package
  async deletePackage(id: string): Promise<void> {
    try {
      const response = await fetch(`/api/packages/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete package');
      }
    } catch (error) {
      console.error('Error deleting package:', error);
      throw error;
    }
  },
};
