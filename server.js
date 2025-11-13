import express from 'express';
import cors from 'cors';
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Path to data files
const companiesFilePath = join(__dirname, 'src', 'data', 'companies.json');
const packagesFilePath = join(__dirname, 'src', 'data', 'packages.json');
const domainsFilePath = join(__dirname, 'src', 'data', 'domains.json');
const transactionsFilePath = join(__dirname, 'src', 'data', 'transactions.json');

// GET endpoint to fetch companies
app.get('/api/companies', (req, res) => {
  try {
    const data = readFileSync(companiesFilePath, 'utf8');
    const companies = JSON.parse(data);
    res.json(companies);
  } catch (error) {
    console.error('Error reading companies:', error);
    res.status(500).json({ error: 'Failed to read companies data' });
  }
});

// POST endpoint to add a new company
app.post('/api/companies', (req, res) => {
  try {
    // Read existing companies
    const data = readFileSync(companiesFilePath, 'utf8');
    const companies = JSON.parse(data);

    // Get the new company data from request body
    const newCompany = req.body;

    // Generate new ID based on existing companies
    const maxId = companies.reduce((max, company) => {
      const id = parseInt(company.id);
      return id > max ? id : max;
    }, 0);

    newCompany.id = String(maxId + 1);

    // Set the current date in YYYY-MM-DD format
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    newCompany.createdDate = formattedDate;

    // Set planUpgrade to false by default if not provided
    if (newCompany.planUpgrade === undefined) {
      newCompany.planUpgrade = false;
    }

    // Add logo if not provided
    if (!newCompany.logo) {
      newCompany.logo = `https://ui-avatars.com/api/?name=${encodeURIComponent(newCompany.name)}&background=6366f1&color=fff`;
    }

    // Add new company at the beginning of the array
    companies.unshift(newCompany);

    // Write back to file
    writeFileSync(companiesFilePath, JSON.stringify(companies, null, 2), 'utf8');

    res.status(201).json(newCompany);
  } catch (error) {
    console.error('Error adding company:', error);
    res.status(500).json({ error: 'Failed to add company' });
  }
});

// PUT endpoint to update a company
app.put('/api/companies/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    // Read existing companies
    const data = readFileSync(companiesFilePath, 'utf8');
    const companies = JSON.parse(data);

    // Find the company index
    const companyIndex = companies.findIndex(c => c.id === id);

    if (companyIndex === -1) {
      return res.status(404).json({ error: 'Company not found' });
    }

    // Update the company while preserving id and createdDate
    const updatedCompany = {
      ...companies[companyIndex],
      ...updatedData,
      id: companies[companyIndex].id, // Preserve original ID
      createdDate: companies[companyIndex].createdDate, // Preserve original date
    };

    // Update logo if name changed
    if (updatedData.name && updatedData.name !== companies[companyIndex].name) {
      updatedCompany.logo = `https://ui-avatars.com/api/?name=${encodeURIComponent(updatedData.name)}&background=6366f1&color=fff`;
    }

    companies[companyIndex] = updatedCompany;

    // Write back to file
    writeFileSync(companiesFilePath, JSON.stringify(companies, null, 2), 'utf8');

    res.json(updatedCompany);
  } catch (error) {
    console.error('Error updating company:', error);
    res.status(500).json({ error: 'Failed to update company' });
  }
});

// DELETE endpoint to delete a company
app.delete('/api/companies/:id', (req, res) => {
  try {
    const { id } = req.params;

    // Read existing companies
    const data = readFileSync(companiesFilePath, 'utf8');
    const companies = JSON.parse(data);

    // Find the company
    const companyIndex = companies.findIndex(c => c.id === id);

    if (companyIndex === -1) {
      return res.status(404).json({ error: 'Company not found' });
    }

    // Remove the company
    const deletedCompany = companies.splice(companyIndex, 1)[0];

    // Write back to file
    writeFileSync(companiesFilePath, JSON.stringify(companies, null, 2), 'utf8');

    res.json({ message: 'Company deleted successfully', company: deletedCompany });
  } catch (error) {
    console.error('Error deleting company:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  }
});

// GET endpoint to fetch packages
app.get('/api/packages', (req, res) => {
  try {
    const packagesData = readFileSync(packagesFilePath, 'utf8');
    const packages = JSON.parse(packagesData);

    // Read transactions to calculate total subscribers for each package
    const transactionsData = readFileSync(transactionsFilePath, 'utf8');
    const transactions = JSON.parse(transactionsData);

    // Calculate subscriber count for each package
    const packagesWithSubscribers = packages.map(pkg => {
      // Count transactions with matching plan name
      const subscriberCount = transactions.filter(
        transaction => transaction.plan === pkg.planName
      ).length;

      return {
        ...pkg,
        totalSubscribers: subscriberCount
      };
    });

    res.json(packagesWithSubscribers);
  } catch (error) {
    console.error('Error reading packages:', error);
    res.status(500).json({ error: 'Failed to read packages data' });
  }
});

// POST endpoint to add a new package
app.post('/api/packages', (req, res) => {
  try {
    // Read existing packages
    const data = readFileSync(packagesFilePath, 'utf8');
    const packages = JSON.parse(data);

    // Get the new package data from request body
    const newPackage = req.body;

    // Generate new ID based on existing packages
    const maxId = packages.reduce((max, pkg) => {
      const id = parseInt(pkg.id);
      return id > max ? id : max;
    }, 0);

    newPackage.id = String(maxId + 1);

    // Set the current date in YYYY-MM-DD format
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    newPackage.createdDate = formattedDate;

    // Add new package at the beginning of the array
    packages.unshift(newPackage);

    // Write back to file
    writeFileSync(packagesFilePath, JSON.stringify(packages, null, 2), 'utf8');

    res.status(201).json(newPackage);
  } catch (error) {
    console.error('Error adding package:', error);
    res.status(500).json({ error: 'Failed to add package' });
  }
});

// PUT endpoint to update a package
app.put('/api/packages/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    // Read existing packages
    const data = readFileSync(packagesFilePath, 'utf8');
    const packages = JSON.parse(data);

    // Find the package index
    const packageIndex = packages.findIndex(p => p.id === id);

    if (packageIndex === -1) {
      return res.status(404).json({ error: 'Package not found' });
    }

    // Update the package while preserving id and createdDate
    const updatedPackage = {
      ...packages[packageIndex],
      ...updatedData,
      id: packages[packageIndex].id, // Preserve original ID
      createdDate: packages[packageIndex].createdDate, // Preserve original date
    };

    packages[packageIndex] = updatedPackage;

    // Write back to file
    writeFileSync(packagesFilePath, JSON.stringify(packages, null, 2), 'utf8');

    res.json(updatedPackage);
  } catch (error) {
    console.error('Error updating package:', error);
    res.status(500).json({ error: 'Failed to update package' });
  }
});

// DELETE endpoint to delete a package
app.delete('/api/packages/:id', (req, res) => {
  try {
    const { id } = req.params;

    // Read existing packages
    const data = readFileSync(packagesFilePath, 'utf8');
    const packages = JSON.parse(data);

    // Find the package
    const packageIndex = packages.findIndex(p => p.id === id);

    if (packageIndex === -1) {
      return res.status(404).json({ error: 'Package not found' });
    }

    // Remove the package
    const deletedPackage = packages.splice(packageIndex, 1)[0];

    // Write back to file
    writeFileSync(packagesFilePath, JSON.stringify(packages, null, 2), 'utf8');

    res.json({ message: 'Package deleted successfully', package: deletedPackage });
  } catch (error) {
    console.error('Error deleting package:', error);
    res.status(500).json({ error: 'Failed to delete package' });
  }
});

// GET endpoint to fetch domains
app.get('/api/domains', (req, res) => {
  try {
    const data = readFileSync(domainsFilePath, 'utf8');
    const domains = JSON.parse(data);
    res.json(domains);
  } catch (error) {
    console.error('Error reading domains:', error);
    res.status(500).json({ error: 'Failed to read domains data' });
  }
});

// POST endpoint to add a new domain
app.post('/api/domains', (req, res) => {
  try {
    // Read existing domains
    const data = readFileSync(domainsFilePath, 'utf8');
    const domains = JSON.parse(data);

    // Get the new domain data from request body
    const newDomain = req.body;

    // Generate new ID based on existing domains
    const maxId = domains.reduce((max, domain) => {
      const id = parseInt(domain.id);
      return id > max ? id : max;
    }, 0);

    newDomain.id = String(maxId + 1);

    // Set the current date in YYYY-MM-DD format
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    newDomain.createdDate = formattedDate;

    // Set status to Pending by default if not provided
    if (!newDomain.status) {
      newDomain.status = 'Pending';
    }

    // Generate company logo if not provided
    if (!newDomain.companyLogo && newDomain.companyName) {
      newDomain.companyLogo = `https://ui-avatars.com/api/?name=${encodeURIComponent(newDomain.companyName)}&background=6366f1&color=fff`;
    }

    // Add new domain at the beginning of the array
    domains.unshift(newDomain);

    // Write back to file
    writeFileSync(domainsFilePath, JSON.stringify(domains, null, 2), 'utf8');

    res.status(201).json(newDomain);
  } catch (error) {
    console.error('Error adding domain:', error);
    res.status(500).json({ error: 'Failed to add domain' });
  }
});

// PUT endpoint to update a domain
app.put('/api/domains/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    // Read existing domains
    const data = readFileSync(domainsFilePath, 'utf8');
    const domains = JSON.parse(data);

    // Find the domain index
    const domainIndex = domains.findIndex(d => d.id === id);

    if (domainIndex === -1) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    // Update the domain while preserving id and createdDate
    const updatedDomain = {
      ...domains[domainIndex],
      ...updatedData,
      id: domains[domainIndex].id, // Preserve original ID
      createdDate: domains[domainIndex].createdDate, // Preserve original date
    };

    // Update company logo if company name changed
    if (updatedData.companyName && updatedData.companyName !== domains[domainIndex].companyName) {
      updatedDomain.companyLogo = `https://ui-avatars.com/api/?name=${encodeURIComponent(updatedData.companyName)}&background=6366f1&color=fff`;
    }

    domains[domainIndex] = updatedDomain;

    // Write back to file
    writeFileSync(domainsFilePath, JSON.stringify(domains, null, 2), 'utf8');

    res.json(updatedDomain);
  } catch (error) {
    console.error('Error updating domain:', error);
    res.status(500).json({ error: 'Failed to update domain' });
  }
});

// PUT endpoint to update domain status (for approval workflow)
app.put('/api/domains/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    if (!['Approved', 'Pending', 'Rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be Approved, Pending, or Rejected' });
    }

    // Read existing domains
    const data = readFileSync(domainsFilePath, 'utf8');
    const domains = JSON.parse(data);

    // Find the domain index
    const domainIndex = domains.findIndex(d => d.id === id);

    if (domainIndex === -1) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    // Update only the status
    domains[domainIndex].status = status;

    // Write back to file
    writeFileSync(domainsFilePath, JSON.stringify(domains, null, 2), 'utf8');

    res.json(domains[domainIndex]);
  } catch (error) {
    console.error('Error updating domain status:', error);
    res.status(500).json({ error: 'Failed to update domain status' });
  }
});

// DELETE endpoint to delete a domain
app.delete('/api/domains/:id', (req, res) => {
  try {
    const { id } = req.params;

    // Read existing domains
    const data = readFileSync(domainsFilePath, 'utf8');
    const domains = JSON.parse(data);

    // Find the domain
    const domainIndex = domains.findIndex(d => d.id === id);

    if (domainIndex === -1) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    // Remove the domain
    const deletedDomain = domains.splice(domainIndex, 1)[0];

    // Write back to file
    writeFileSync(domainsFilePath, JSON.stringify(domains, null, 2), 'utf8');

    res.json({ message: 'Domain deleted successfully', domain: deletedDomain });
  } catch (error) {
    console.error('Error deleting domain:', error);
    res.status(500).json({ error: 'Failed to delete domain' });
  }
});

// GET endpoint to fetch transactions (read-only)
app.get('/api/transactions', (req, res) => {
  try {
    const data = readFileSync(transactionsFilePath, 'utf8');
    const transactions = JSON.parse(data);
    res.json(transactions);
  } catch (error) {
    console.error('Error reading transactions:', error);
    res.status(500).json({ error: 'Failed to read transactions data' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
