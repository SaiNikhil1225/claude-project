The application will contain the following pages:

✅ Companies
✅ Subscriptions
✅ Packages
✅ Domain
✅ Purchase Transaction

✅ GENERAL REQUIREMENTS

Framework: React JS + TypeScript

UI: Bootstrap / Tailwind

Fully responsive layout

Reusable components

Pagination, sorting, filters, search

Icon support for Edit / View / Delete / Download buttons

Status indicators with badge colors (Active, Inactive, Paid, Unpaid, Approved, Pending, Rejected)

Dummy static JSON data (no backend yet)

✅ GLOBAL COMPONENTS

Create reusable UI components:

Component	Purpose
PageHeader	Title + Subtitle + Action buttons (Add, Reload, Collapse)
StatsCard	Small KPI cards (Count, Name, Trend chart)
DataTable	Reusable table with pagination, sorting, checkboxes
SearchBar	Global search input
DropdownFilter	Filter by Plan, Status, Sorting
StatusBadge	Colored status labels
Pagination	Page selector
✅ FOLDER STRUCTURE
src/
 ├─ pages/
 │   ├─ Companies/
 │   ├─ Subscriptions/
 │   ├─ Packages/
 │   ├─ Domain/
 │   └─ PurchaseTransaction/
 ├─ components/
 │   ├─ StatsCard/
 │   ├─ Table/
 │   ├─ Filters/
 │   ├─ StatusBadge/
 │   └─ Pagination/
 ├─ data/
 │   ├─ companies.json
 │   ├─ subscriptions.json
 │   ├─ packages.json
 │   ├─ domains.json
 │   └─ transactions.json
 ├─ types/
 │   ├─ Company.ts
 │   ├─ Subscription.ts
 │   ├─ Package.ts
 │   ├─ Domain.ts
 │   └─ PurchaseTransaction.ts
 ├─ assets/
 └─ utils/
     └─ formatters.ts

✅ PAGE-BY-PAGE REQUIREMENTS
✅ ✅ 1. Companies Page
Header

Title: “Companies”

Subtitle: “Manage your companies”

Buttons:

Reload

Collapse

Add Company

Stats Cards

Total Companies

Active Companies

Inactive Companies

Company Location

Each card includes:
✔ Count
✔ Small sparkline chart
✔ Icons

Filters

Search bar

Date Range Picker

Select Plan

Select Status

Sort By (Last 7 days, Last 30 days, etc.)

Table Columns

Checkbox

Company Name (with logo icon)

Email

Account URL

Plan (Monthly/Yearly + Upgrade badge)

Created Date

Status (Active/Inactive)

Actions (View, Edit, Delete)

Pagination at bottom
✅ ✅ 2. Subscriptions Page

Title: “Subscriptions – Manage your subscriptions”

Stats Cards

Total Transaction ($)

Total Subscribers

Active Subscribers

Expired Subscribers

Each shows:
✔ Count
✔ Trend indicator (positive/negative)
✔ Mini sparkline

Filters

Search input

Date Range

Select Plan

Select Status

Sort by (last 7 days, etc.)

Table

Columns:

Checkbox

Company Name + logo

Plan

Billing Cycle

Payment Method

Amount

Created On

Expired On

Status (Paid / Unpaid)

Pagination at bottom.

✅ ✅ 3. Packages Page

Title: Manage your packages

Stats Cards

Total Plans

Active Plans

Inactive Plans

No. of Plan Types

Actions

Reload

Collapse

Add Packages

Filters

Select Status

Sort By

Table Columns

Checkbox

Plan Name

Plan Type (Monthly / Yearly)

Total Subscribers

Price

Created Date

Status

Actions (Edit / Delete)

Pagination at bottom.

✅ ✅ 4. Domain Page

Title: Manage your domain

Filters

Search

Select Plan Type

Select Status

Sort By

Table columns

Checkbox

Company Name + logo

Domain URL

Plan

Created Date

Status (Approved / Pending / Rejected)

Actions: View / Edit / Delete

Pagination:

Row per page dropdown

Page selector

✅ ✅ 5. Purchase Transaction Page

Title: Manage your purchase transaction

Filters

Search

Payment Method dropdown

Select Status

Sort by

Table Columns

Checkbox

Invoice ID

Customer + logo

Email

Created Date

Amount

Payment Method

Status (Paid / Unpaid)

Download Invoice button

Pagination bottom.

✅ EXPECTED OUTPUT

✔ Fully responsive UI
✔ All screens should match the layout in the mockups
✔ All buttons, filters, tables, badges, icons implemented
✔ Reusable components across all pages
✔ Clean TypeScript models and JSON data
✔ Can navigate between all pages