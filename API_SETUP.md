# Company Management API Setup

This document explains how the company data persistence works in this application.

## Architecture

The application now uses a client-server architecture:

1. **Frontend (React + Vite)** - Runs on `http://localhost:5177`
2. **Backend (Express)** - Runs on `http://localhost:3001`
3. **Data Storage** - JSON file at `src/data/companies.json`

## How It Works

### Adding a New Company

When you submit the "Add Company" form:

1. The form data is sent to the backend API (`POST /api/companies`)
2. The backend server:
   - Reads the existing companies from `companies.json`
   - Generates a new unique ID
   - Sets the current date in `YYYY-MM-DD` format
   - Adds the new company to the beginning of the array
   - Writes the updated data back to `companies.json`
3. The frontend fetches the updated list from the server
4. The table automatically displays the new company

### Current Date Storage

The backend automatically sets the `createdDate` field to the current date when adding a new company. The format is `YYYY-MM-DD` (e.g., "2024-11-07").

## Running the Application

You need to run **TWO** servers:

### Terminal 1 - Backend Server
```bash
npm run server
```
This starts the Express API server on port 3001.

### Terminal 2 - Frontend Dev Server
```bash
npm run dev
```
This starts the Vite development server on port 5177.

## API Endpoints

### GET /api/companies
Fetches all companies from the JSON file.

**Response:**
```json
[
  {
    "id": "1",
    "name": "TechCorp Inc",
    "email": "contact@techcorp.com",
    "accountUrl": "techcorp.saas.com",
    "plan": "Yearly",
    "planUpgrade": false,
    "createdDate": "2024-01-15",
    "status": "Active",
    "location": "San Francisco, CA"
  }
]
```

### POST /api/companies
Adds a new company to the JSON file.

**Request Body:**
```json
{
  "name": "New Company",
  "email": "contact@newcompany.com",
  "accountUrl": "https://newcompany.com",
  "plan": "Monthly",
  "status": "Active",
  "location": "New York, NY"
}
```

**Response:**
```json
{
  "id": "6",
  "name": "New Company",
  "email": "contact@newcompany.com",
  "accountUrl": "https://newcompany.com",
  "plan": "Monthly",
  "planUpgrade": false,
  "createdDate": "2024-11-07",
  "status": "Active",
  "location": "New York, NY",
  "logo": "https://ui-avatars.com/api/?name=New%20Company&background=6366f1&color=fff"
}
```

## Files Modified

1. **server.js** - Express backend server with API endpoints
2. **vite.config.ts** - Added proxy configuration to forward `/api` calls to backend
3. **src/services/companiesAPI.ts** - API service layer for frontend
4. **src/pages/Companies/Companies.tsx** - Updated to use API instead of local state
5. **package.json** - Added `server` script

## Data Persistence

All company data is persisted in `src/data/companies.json`. When you add a new company:
- The data is immediately written to the file
- The file is formatted with 2-space indentation
- New companies are added at the beginning of the array
- The data persists even after restarting the servers

## Error Handling

The application includes error handling for:
- Failed API requests
- Network errors
- File read/write errors

If an error occurs, the user will see an alert message, and errors are logged to the console.
