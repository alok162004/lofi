# Neb.ai (formerly Opus) — Project Summary & Progress Log
**Multi-Tenant Business Management SaaS**
*Built by UniCord Tech (UCT) — Aniket Prasad + Alok Bhuyan*

---

## 1. Project Overview & Architecture
Neb.ai is a multi-tenant business management and invoicing SaaS application designed for small to medium enterprises. It allows business owners to manage items, bundle them into products, manage customers/suppliers, generate GST-compliant invoices across various document types, track payments/bank balances, log expenses, and send payment reminders.

### Technology Stack
*   **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Framer Motion
*   **Backend**: Node.js + Express + TypeScript
*   **Database**: PostgreSQL via Supabase
*   **ORM**: Prisma ORM
*   **Authentication**: Supabase Auth + Server-Side Rendering (SSR) cookie session management
*   **Storage**: Supabase Storage (for PDF invoices and product/item images)
*   **Task Runners/Cron**: Node-cron (for automated reminder scans)

---

## 2. Directory Structure
```
Neb.ai/
├── client/                                  # Next.js 14 Frontend
│   ├── src/
│   │   ├── app/                             # Pages & Routing (App Router)
│   │   │   ├── (auth)/                      # Login / Registration screens
│   │   │   ├── (dashboard)/                 # Main authenticated routes
│   │   │   │   ├── dashboard/               # KPI Dashboard & charts
│   │   │   │   ├── products/                # Product management
│   │   │   │   ├── items/                   # Item & inventory list
│   │   │   │   ├── parties/                 # Customers / Suppliers
│   │   │   │   ├── invoices/                # Invoices / Quotations / Challans
│   │   │   │   ├── reminders/               # Payment reminders dashboard
│   │   │   │   ├── import-export/           # CSV Import / Excel Export / Backups
│   │   │   │   ├── pos/                     # POS / Quick Billing interface
│   │   │   │   ├── reports/                 # Financial / GST reports
│   │   │   │   └── settings/                # 5-tab settings panel
│   │   │   ├── globals.css                  # Global styles
│   │   │   └── layout.tsx                   # Root template with toast providers
│   │   ├── components/                      # Reusable components
│   │   │   ├── ui/                          # shadcn/ui primitives
│   │   │   ├── dashboard/                   # Sidebar & Header
│   │   │   └── products/items/invoices/     # Feature-specific components
│   │   ├── hooks/                           # Custom React Query hooks
│   │   ├── store/                           # Zustand stores (auth, business)
│   │   ├── utils/                           # Supabase client/server/middleware config
│   │   └── lib/                             # Shared helpers (API axios instance, GST calculations)
│   ├── .env.local                           # Client configuration variables
│   └── package.json
│
├── server/                                  # Express Backend
│   ├── prisma/
│   │   ├── schema.prisma                    # Core Prisma models
│   │   └── migrations/                      # SQL migrations
│   ├── src/
│   │   ├── routes/                          # Express API route declarations
│   │   ├── controllers/                     # Route handler controllers
│   │   ├── services/                        # Business logic & calculations
│   │   ├── middleware/                      # Auth, rate limits, multi-tenant checks
│   │   ├── utils/                           # ID generator, standard API responses
│   │   ├── config/                          # Logger, environment configuration
│   │   └── index.ts                         # Express app entry point
│   ├── .env                                 # Server environment variables
│   └── package.json
└── PROJECT_SUMMARY.md                       # This file
```

---

## 3. Core Business & Architecture Rules

1.  **Multi-Tenant Isolation**: Tenant isolation is enforced at the database level and guaranteed via the `tenant.middleware.ts`. Every SQL query includes the request's `businessId`. Users see only their own data.
2.  **Unique Code Generator (`idGenerator.ts`)**: Code counters are incremented on a per-business basis:
    *   Products: `PRD-0001`, `PRD-0002`...
    *   Items: `ITM-0001`, `ITM-0002`...
    *   Parties: `CUS-0001` (Customer), `SUP-0001` (Supplier)...
    *   Invoices: Prefix (`INV`, `QUO`, etc.) + Year + Sequence (e.g. `INV-2026-0001`).
3.  **Product-Item Engine & Shared Flag**: An item can belong to multiple products. When an item is added to more than one product, the system automatically detects this and sets `isShared = true` on the join records. If it falls back to 1 product, `isShared` is reset to `false`.
4.  **The Deduction Rule (Strict)**: When a deduction is applied to a Product, the full deduction amount is applied to *each* item in the bundle individually (not split). E.g. Deducting ₹1,600 from a 3-item product creates 3 individual `PriceAdjustment` records of ₹1,600 each.
5.  **GST Supply Type Detection**:
    *   **Intra-State**: Business State = Party State → CGST (GstRate / 2) + SGST (GstRate / 2)
    *   **Inter-State**: Business State ≠ Party State → IGST (Full GstRate)

---

## 4. Core Database Schema (Prisma)
*   **Business**: Core tenant profile.
*   **UserBusiness**: Links Supabase user uuid to a Business with role-based permissions (`OWNER`, `ADMIN`, `STAFF`, `VIEWER`).
*   **Unit**: User-defined units of measurement (`pcs`, `kg`, `ltr`, `box`, etc.).
*   **Item**: Product/service details, stock levels, GST rates, HSN codes, and base prices.
*   **Product**: Groups items together for pricing/bundling.
*   **ProductItem**: Join table mapping `Product ↔ Item` with shared state indicators.
*   **PriceAdjustment**: Logs deductions applied to items.
*   **Party**: Customers and Suppliers.
*   **Invoice**: Tracks sales, purchases, quotations, proformas, challans, orders, and vouchers.
*   **InvoiceLineItem**: Invoice line items taking static snapshots of item/pricing at the time of creation.
*   **Expense**: Business expenses mapped to default categories.
*   **BankAccount**: Cash-in-hand or bank accounts with real-time balance tracking.
*   **BankTransaction**: Tracks deposits, withdrawals, transfers, and links to invoices/expenses.
*   **BusinessSettings**: Controls invoice templates (Minimal/Professional/Branded), toggles, prefixes, and currency defaults.

---

## 5. Phase-by-Phase Development Progress

### Phase 1: Project Scaffold & Supabase Init
*   Scaffolded Next.js and Express projects with TypeScript.
*   Connected Prisma to Supabase PostgreSQL using connection pooling (`DATABASE_URL`) and direct migrations (`DIRECT_URL`).
*   Created helper functions to authenticate requests using the `@supabase/ssr` cookies strategy.

### Phase 2: Lightning Auth & Tenant Setup
*   Auth handles sessions purely through Supabase.
*   Implemented registration flow: creating Supabase Auth User → creating `Business` → creating `UserBusiness` record.
*   Created tenant middleware that decodes JWT, verifies access, and binds `businessId` and `userBusinessId` to Express requests.

### Phase 3: Product-Item Engine
*   Implemented CRUD operations for Products and Items with automatic sequential code generation.
*   Built the `ProductItem` shared-detection module that updates `isShared` flags dynamically.
*   Implemented the strict `applyDeductionToProduct` method.
*   Developed the **Product Tree UI** with SVG connector lines and a **Deduction Modal** showing real-time price reductions.

### Phase 4: Party Management, GST Calculation & Invoices
*   Created Customer & Supplier routes.
*   Developed `gst.service.ts` (backend) and `gst.ts` (frontend helper) for live CGST/SGST/IGST breakdown.
*   Built the interactive **Invoice Builder** with live totalizers.
*   Added PDF generation on invoice creation: Puppeteer renders the preview inside Express, uploads it to Supabase Storage `invoices` bucket, and saves the URL.

### Phase 5: Dashboard, Reports & Stock Management
*   Designed the main dashboard featuring KPI cards (Sales, Receivables, Stock Alerts) and Recharts trend lines.
*   Created GSTR-1, stock value, and Profit/Loss report endpoints.
*   Added excel export for GSTR-1 using `exceljs`.
*   Designed the Stock Management UI with quick stock adjustment dialogs.
*   Built the collapsible sidebar navigation with slide transitions.

### Phase 6: Hardening, Logging & Notifications
*   Implemented rate-limiting (Auth limiter, General API limiter, PDF limiter).
*   Configured Winston logging (console + files output) and mapped HTTP requests through morgan.
*   Developed `notification.service.ts` supporting Nodemailer (Email attachments) and Twilio (WhatsApp alerts).
*   Applied database indexes for optimal query execution speed.

### Phases 7–10: Expenses, Bank Accounts, Custom Units & Doc Conversions
*   **Custom Units**: Added a settings view to define measurement units (abbreviations, descriptions) and bind them to items.
*   **Expenses**: Created expense tracking with categories (Rent, Salaries, Materials, etc.) and linked payments to cash/bank accounts.
*   **Bank Accounts**: Rebuilt cash flow tracking. Users create accounts, transfer funds, track defaults, and auto-debit/credit balances via invoice payments or expenses.
*   **Document Conversions**: Enabled creating a Quotation or Sales Order and converting it with one-click into a Tax Invoice, copying line items and updating status.

### Phase 11: Payment Reminders
*   **Backend**: Overdue invoices grouped by party, sorted by oldest overdue. Implemented stats tracking and reminder logs.
*   **Frontend**: Built a dedicated `Reminders` page with color-coded cards highlighting days overdue.
*   **Delivery**: Enabled one-click WhatsApp web links with template messages and email mailto fallbacks.

### Phase 12: Settings Enhancements
*   Developed a 5-tab settings panel:
    1.  *Business Profile*: Primary details and GSTIN.
    2.  *Invoice Customization*: Pick from 3 layouts (Minimal/Professional/Branded), toggle bank accounts, signatures, or due dates.
    3.  *Document Prefixes*: Re-configure prefixes for Invoice (INV), Quotation (QUO), Delivery Challan (DC), etc.
    4.  *Team Members*: List team members and modify their roles (Owner, Admin, Staff, Viewer).
    5.  *Integrations*: Connected email and notification channels.

### Phase 13: Bulk Import & Export
*   **Import**: Added CSV parsing for items and parties. Features duplicate-checking (by item code or name) and returns structured row-by-row error logs.
*   **Export**: Exports items and parties into styled, violet-themed Excel spreadsheets. Supports full JSON data backups.

### Phase 14: POS / Counter Billing
*   Developed a high-speed Point of Sale screen (`/pos`):
    *   Left side: Grid of inventory items (filterable, search-focused, with stock alerts).
    *   Right side: Interactive cart with quantity handlers and real-time GST computation.
    *   Includes type-ahead customer selector with automatic fallback to "Walk-in Customer".
    *   Supports invoice-level flat discounts.
    *   Saves invoices as SALE invoices instantly and launches a success completion overlay.

---

## 6. How to Run & Verify

1.  **Backend Server Setup**:
    ```bash
    cd server
    npm install
    npx prisma generate
    npx prisma migrate deploy # deploy existing migrations
    npm run dev
    # Runs at http://localhost:5000
    ```
2.  **Frontend Client Setup**:
    ```bash
    cd client
    npm install
    npm run dev
    # Runs at http://localhost:3000
    ```

3.  **Compilation Check**:
    To ensure no type regressions, run typescript checks:
    *   Server: `cd server && npx tsc --noEmit`
    *   Client: `cd client && npx tsc --noEmit`
    *   *Result: Both compile cleanly with no errors.*
