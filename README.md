# SaaS Admin Dashboard

A modern, responsive SaaS Admin Dashboard built with React, TypeScript, and Tailwind CSS. This dashboard provides a comprehensive overview of company statistics, revenue, subscriptions, and transactions.

## Features

- **Responsive Design**: Fully responsive layout that works on all devices
- **Modern UI/UX**: Clean interface with smooth animations and transitions
- **Real-time Statistics**: Display key metrics with trend indicators
- **Interactive Charts**: Bar charts, revenue graphs, and pie charts using Chart.js
- **Data Tables**: View recent transactions, registered companies, and expired plans
- **TypeScript**: Full type safety throughout the application
- **Tailwind CSS**: Utility-first CSS framework for styling

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Chart.js & react-chartjs-2** - Data visualization
- **Lucide React** - Icon library

## Project Structure

```
src/
├── components/
│   ├── Navbar/          # Top navigation bar
│   ├── Sidebar/         # Side menu
│   ├── StatsCard/       # Statistics cards with sparklines
│   ├── BarChart/        # Weekly companies bar chart
│   ├── PieChart/        # Plan distribution pie chart
│   ├── RevenueChart/    # Monthly revenue chart
│   └── DataTable/       # Reusable data table
├── pages/
│   └── Dashboard.tsx    # Main dashboard page
├── types/
│   └── dashboard.types.ts # TypeScript interfaces
├── services/
│   └── dashboardAPI.ts  # Static data and API functions
└── utils/
    └── helpers.ts       # Utility functions
```

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Dashboard Sections

### Statistics Cards
- Total Companies
- Active Companies
- Total Subscribers
- Total Earnings

Each card displays:
- Current value
- Trend percentage (up/down)
- Sparkline visualization

### Charts
- **Companies Weekly**: Bar chart showing daily company registrations
- **Revenue Monthly**: Bar chart displaying monthly revenue (Jan-Dec)
- **Top Plans**: Pie chart showing plan distribution (Basic, Premium, Enterprise)

### Data Tables
- **Recent Transactions**: Latest purchase transactions with company details
- **Recently Registered Companies**: New company registrations
- **Recent Plan Expired**: Companies with expired subscriptions

## Customization

### Update Static Data

Edit `src/services/dashboardAPI.ts` to modify:
- Company data
- Transaction records
- Revenue figures
- Plan statistics

### Modify Styling

The project uses Tailwind CSS. Configuration can be found in:
- `tailwind.config.js` - Tailwind configuration
- `src/index.css` - Global styles

### Add New Components

Follow the existing component structure in `src/components/`. Each component should:
- Use TypeScript interfaces
- Be self-contained in its own folder
- Export as default

## License

MIT
