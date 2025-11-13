Create a responsive SaaS Admin Dashboard page in React JS with TypeScript using modern UI/UX practices. The layout should match the attached mockup.

✅ UI/Framework Requirements

Use React JS + TypeScript

Use Bootstrap / Tailwind for styling

Layout must be fully responsive

Use reusable components and proper folder structure

✅ Dashboard Sections to Include
1. Top Navigation Bar

App logo at left

Notification & profile avatar at right

Date range filter on top–right

2. Sidebar Menu

Items:

Dashboard

Companies

Subscriptions

Packages

Domain

Purchase Transaction

Ensure active state highlight for Dashboard.

✅ Main Dashboard Content
✔ Welcome Section

“Welcome, Admin”

Display total orders message

Highlighted banner welcoming “Adrian” with count of new companies

✔ Statistics Cards (4 cards)

Each card contains:

Title

Numeric value

Trend percentage with up/down indicator

Small bar/line sparkline graphic

Example Cards:

Total Companies

Active Companies

Total Subscribers

Total Earnings

✅ Charts Section

Companies weekly bar chart

Days: M T W T F S S

Black vertical bars

Footer: “+5 Companies from last month”

Revenue bar graph (Monthly)

Bar chart for Jan–Dec

Show yearly increase % (+40%)

Pie/Donut Chart – Top Plans

Basic 60%

Premium 20%

Enterprise 20%

Use react-chartjs-2 or recharts library.

✅ Tables / Lists
A) Recent Transactions

Company Logo

Company Name

Transaction ID

Subscription plan (Basic / Premium / Advanced / Enterprise)

Amount

Date

B) Recently Registered Companies

Company logo

Name

Plan type (Monthly / Yearly)

User Count

C) Recent Plan Expired

Company name

Expired date

Action button: “Send Reminder”

Each list should have a "View All" button.

✅ Folder Structure
src/
 ├─ components/
 │   ├─ Navbar/
 │   ├─ Sidebar/
 │   ├─ StatsCard/
 │   ├─ BarChart/
 │   ├─ PieChart/
 │   ├─ DataTable/
 │   └─ RevenueChart/
 ├─ pages/
 │   └─ Dashboard.tsx
 ├─ types/
 │   └─ dashboard.types.ts
 ├─ services/
 │   └─ dashboardAPI.ts
 ├─ assets/
 │   └─ icons & logos
 └─ utils/
     └─ helpers.ts

✅ Data Behavior

Use static JSON data (no backend required)

Create interfaces in TypeScript:

Company

Transaction

Revenue

PlanStats

✅ Expected Output

Fully responsive dashboard

Pixel‐perfect alignment with mockup

Clean UI: shadows, spacing, card layouts

Reusable components with TypeScript interfaces

Charts visually matching mockup styling

✅ This prompt is ready to be used in GitHub Copilot / Cursor AI / ChatGPT to generate the full dashboard code.