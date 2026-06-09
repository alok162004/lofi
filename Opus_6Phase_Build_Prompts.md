# OPUS — 6-Phase Build Prompts
### Multi-Tenant Business Management SaaS
### Built by UniCord Tech (UCT) — Aniket Prasad + Alok Bhuyan

**Stack**
- Frontend: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Backend: Node.js + Express + TypeScript
- Database: PostgreSQL via Supabase
- ORM: Prisma
- Auth: Supabase Auth + SSR
- Storage: Supabase Storage

---

## COMPLETE FOLDER STRUCTURE

```
Opus/
├── client/                                    ← Next.js 14 Frontend
│   ├── public/
│   │   └── fonts/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── register/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── layout.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── dashboard/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── products/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── items/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── parties/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── invoices/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── new/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── [id]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── reports/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── layout.tsx
│   │   │   ├── globals.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── ui/                            ← shadcn/ui base components
│   │   │   ├── auth/
│   │   │   │   └── LoginForm.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   └── StatCard.tsx
│   │   │   ├── products/
│   │   │   │   ├── ProductCard.tsx
│   │   │   │   ├── ProductTree.tsx
│   │   │   │   └── SharedItemBadge.tsx
│   │   │   ├── items/
│   │   │   │   ├── ItemCard.tsx
│   │   │   │   └── DeductionModal.tsx
│   │   │   ├── invoices/
│   │   │   │   ├── InvoiceBuilder.tsx
│   │   │   │   ├── InvoicePreview.tsx
│   │   │   │   └── LineItemRow.tsx
│   │   │   └── shared/
│   │   │       ├── GSTBadge.tsx
│   │   │       ├── CurrencyInput.tsx
│   │   │       └── UniqueIdBadge.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useProducts.ts
│   │   │   ├── useItems.ts
│   │   │   ├── useParties.ts
│   │   │   └── useInvoices.ts
│   │   ├── lib/
│   │   │   ├── api.ts
│   │   │   ├── gst.ts
│   │   │   └── utils.ts
│   │   ├── utils/
│   │   │   └── supabase/
│   │   │       ├── server.ts                  ← Supabase server client
│   │   │       ├── client.ts                  ← Supabase browser client
│   │   │       └── middleware.ts              ← Supabase session middleware
│   │   ├── store/
│   │   │   ├── authStore.ts
│   │   │   └── businessStore.ts
│   │   └── types/
│   │       ├── auth.types.ts
│   │       ├── product.types.ts
│   │       ├── item.types.ts
│   │       ├── party.types.ts
│   │       └── invoice.types.ts
│   ├── middleware.ts                           ← Next.js root middleware
│   ├── .env.local
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── server/                                    ← Node.js + Express Backend
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── product.routes.ts
│   │   │   ├── item.routes.ts
│   │   │   ├── party.routes.ts
│   │   │   ├── invoice.routes.ts
│   │   │   └── report.routes.ts
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   ├── product.controller.ts
│   │   │   ├── item.controller.ts
│   │   │   ├── party.controller.ts
│   │   │   ├── invoice.controller.ts
│   │   │   └── report.controller.ts
│   │   ├── services/
│   │   │   ├── product.service.ts
│   │   │   ├── item.service.ts
│   │   │   ├── invoice.service.ts
│   │   │   ├── gst.service.ts
│   │   │   ├── pdf.service.ts
│   │   │   └── deduction.service.ts
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── tenant.middleware.ts
│   │   │   ├── validate.middleware.ts
│   │   │   └── rateLimit.middleware.ts
│   │   ├── utils/
│   │   │   ├── idGenerator.ts
│   │   │   └── response.ts
│   │   ├── config/
│   │   │   ├── db.ts                          ← Prisma client singleton
│   │   │   └── env.ts
│   │   └── index.ts
│   ├── .env
│   ├── tsconfig.json
│   └── package.json
│
└── README.md
```

---

## CORE BUSINESS RULES (read before every phase)

```
RULE 1 — Every Product has a unique auto-generated code: PRD-0001, PRD-0002 ...
RULE 2 — Every Item has a unique auto-generated code: ITM-0001, ITM-0002 ...
RULE 3 — An Item CAN belong to multiple Products (shared item)
RULE 4 — When the same item_id appears in 2+ products, system auto-sets isShared = true
RULE 5 — DEDUCTION RULE (critical — never break this):
          Deduct ₹1600 from a Product = each item individually gets -₹1600
          Item 1: -₹1600
          Item 2: -₹1600
          Item 3: -₹1600
          WRONG: Item1 + Item2 + Item3 = ₹1600 shared total (forbidden)
          RIGHT: Every item absorbs the full deduction amount independently
RULE 6 — Every User sees ONLY their own business data (multi-tenant isolation)
RULE 7 — Price and weight on every item are MANUALLY entered by the user
RULE 8 — Auth is handled by Supabase Auth (not custom JWT)
RULE 9 — Database is Supabase PostgreSQL accessed via Prisma ORM
RULE 10 — No GitHub push commands. No Vercel. No deployment steps in prompts.
```

---
---

# ══════════════════════════════════════════════════════
# PHASE 1 — [USE: CLAUDE CODE]
# Project Scaffold + Supabase Setup + Prisma Schema
# ══════════════════════════════════════════════════════

## What this phase builds
- Complete folder and file structure for `Opus/client/` and `Opus/server/`
- Supabase client helpers (server, browser, middleware)
- Full Prisma schema with all tables
- Environment files configured and ready

---

## STEP 1 — Create the project structure

```bash
# You are inside Opus/ root

# --- CLIENT SETUP ---
cd client
npx create-next-app@latest . \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --no-git
```

---

## STEP 2 — Install ALL client packages

```bash
cd client

# Supabase (auth + SSR)
npm install @supabase/supabase-js @supabase/ssr

# UI and styling
npm install \
  clsx \
  tailwind-merge \
  class-variance-authority \
  lucide-react \
  framer-motion

# shadcn/ui setup
npx shadcn@latest init --defaults
npx shadcn@latest add \
  button \
  input \
  label \
  card \
  badge \
  table \
  dialog \
  select \
  toast \
  dropdown-menu \
  avatar \
  separator \
  skeleton \
  switch \
  tooltip \
  form \
  sonner

# State + data fetching
npm install \
  zustand \
  @tanstack/react-query \
  axios

# Forms and validation
npm install \
  react-hook-form \
  @hookform/resolvers \
  zod

# Charts
npm install recharts

# Utilities
npm install \
  date-fns \
  js-cookie \
  numeral

# Types
npm install --save-dev \
  @types/js-cookie \
  @types/numeral
```

---

## STEP 3 — Install ALL server packages

```bash
cd ../server

# Init
npm init -y

# Core
npm install \
  express \
  cors \
  helmet \
  dotenv \
  cookie-parser \
  morgan

# Supabase (for admin operations and storage)
npm install @supabase/supabase-js

# Prisma ORM
npm install @prisma/client
npm install --save-dev prisma

# Validation
npm install zod

# PDF generation
npm install puppeteer

# Notifications
npm install nodemailer twilio

# Utilities
npm install \
  uuid \
  date-fns \
  exceljs \
  express-rate-limit \
  winston \
  multer

# TypeScript + dev tools
npm install --save-dev \
  typescript \
  ts-node \
  tsx \
  tsconfig-paths \
  nodemon \
  @types/express \
  @types/node \
  @types/bcryptjs \
  @types/cookie-parser \
  @types/cors \
  @types/uuid \
  @types/multer \
  @types/morgan \
  @types/nodemailer

# Init Prisma
npx prisma init
```

---

## STEP 4 — Supabase client helpers

### File: `client/.env.local`
```env
NEXT_PUBLIC_SUPABASE_URL=https://vfhoqngijnjkkbykzwmu.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_JYEpanodGABg1ja1YHb3tQ_qT4kmUU0
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=Opus
NEXT_PUBLIC_PRIMARY_COLOR=#00D092
NEXT_PUBLIC_SECONDARY_COLOR=#00042C
```

### File: `client/src/utils/supabase/server.ts`
```typescript
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const createClient = (cookieStore: Awaited<ReturnType<typeof cookies>>) => {
  return createServerClient(
    supabaseUrl!,
    supabaseKey!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from Server Component — safe to ignore
          }
        },
      },
    }
  );
};
```

### File: `client/src/utils/supabase/client.ts`
```typescript
import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const createClient = () =>
  createBrowserClient(supabaseUrl!, supabaseKey!);
```

### File: `client/src/utils/supabase/middleware.ts`
```typescript
import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const createClient = (request: NextRequest) => {
  let supabaseResponse = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    supabaseUrl!,
    supabaseKey!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  return supabaseResponse;
};
```

### File: `client/middleware.ts` (Next.js root middleware)
```typescript
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
  const supabaseResponse = createClient(request);

  // Protected routes: redirect to /login if not authenticated
  const protectedPaths = ["/dashboard", "/products", "/items", "/parties", "/invoices", "/reports"];
  const isProtected = protectedPaths.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  );

  if (isProtected) {
    const {
      data: { session },
    } = await (supabaseResponse as any).supabase?.auth.getSession() ?? { data: { session: null } };

    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

---

## STEP 5 — Server environment file

### File: `server/.env`
```env
# Supabase PostgreSQL — Prisma connection (pooled for queries)
DATABASE_URL="postgresql://postgres.vfhoqngijnjkkbykzwmu:[YOUR-PASSWORD]@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

# Supabase PostgreSQL — Direct connection (for migrations only)
DIRECT_URL="postgresql://postgres.vfhoqngijnjkkbykzwmu:[YOUR-PASSWORD]@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres"

# Supabase project keys
SUPABASE_URL=https://vfhoqngijnjkkbykzwmu.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# App
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# Notifications (fill when ready)
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE=+1234567890
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your-app-password
```

---

## STEP 6 — Prisma schema

### File: `server/prisma/schema.prisma`
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

// ─── BUSINESS ─────────────────────────────────────────────────
model Business {
  id          String   @id @default(uuid())
  name        String
  gstNumber   String?
  email       String   @unique
  phone       String?
  address     String?
  state       String?
  pincode     String?
  logo        String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  users        UserBusiness[]
  products     Product[]
  items        Item[]
  parties      Party[]
  invoices     Invoice[]

  @@index([email])
}

// ─── USER + BUSINESS LINK ─────────────────────────────────────
// Auth is handled by Supabase Auth (supabase_user_id = Supabase Auth UUID)
// This table links a Supabase auth user to one or more businesses
model UserBusiness {
  id             String   @id @default(uuid())
  supabaseUserId String              // Supabase Auth user.id
  businessId     String
  role           Role     @default(OWNER)
  name           String
  email          String
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  business       Business @relation(fields: [businessId], references: [id], onDelete: Cascade)
  invoices       Invoice[]

  @@unique([supabaseUserId, businessId])
  @@index([supabaseUserId])
  @@index([businessId])
}

enum Role {
  OWNER
  ADMIN
  STAFF
  VIEWER
}

// ─── PRODUCT ──────────────────────────────────────────────────
model Product {
  id          String   @id @default(uuid())
  businessId  String
  productCode String              // PRD-0001, PRD-0002 ...
  name        String
  description String?
  category    String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  business         Business         @relation(fields: [businessId], references: [id], onDelete: Cascade)
  productItems     ProductItem[]
  invoiceLineItems InvoiceLineItem[]

  @@unique([businessId, productCode])
  @@index([businessId])
}

// ─── ITEM ─────────────────────────────────────────────────────
model Item {
  id            String   @id @default(uuid())
  businessId    String
  itemCode      String              // ITM-0001, ITM-0002 ...
  name          String
  description   String?
  unit          String   @default("pcs")
  basePrice     Float               // manually entered by user
  weight        Float?              // manually entered by user (kg)
  gstRate       Float    @default(18)
  hsnCode       String?
  currentStock  Float    @default(0)
  lowStockAlert Float    @default(10)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  business          Business          @relation(fields: [businessId], references: [id], onDelete: Cascade)
  productItems      ProductItem[]
  invoiceLineItems  InvoiceLineItem[]
  priceAdjustments  PriceAdjustment[]

  @@unique([businessId, itemCode])
  @@index([businessId])
}

// ─── PRODUCT ↔ ITEM JOIN TABLE ────────────────────────────────
// isShared is auto-set to true when the same itemId exists in 2+ products
model ProductItem {
  id        String   @id @default(uuid())
  productId String
  itemId    String
  isShared  Boolean  @default(false)
  addedAt   DateTime @default(now())

  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  item      Item    @relation(fields: [itemId], references: [id], onDelete: Cascade)

  @@unique([productId, itemId])
  @@index([itemId])
}

// ─── PRICE ADJUSTMENT (per-item deduction) ────────────────────
// STRICT RULE: amount here = full deduction amount per item
// If ₹1600 deducted from Product with 3 items:
//   → 3 records created, each with amount = 1600
//   → NOT 533 per item
model PriceAdjustment {
  id        String         @id @default(uuid())
  itemId    String
  productId String
  amount    Float
  reason    String?
  type      AdjustmentType @default(DEDUCTION)
  appliedAt DateTime       @default(now())

  item      Item @relation(fields: [itemId], references: [id], onDelete: Cascade)

  @@index([itemId])
}

enum AdjustmentType {
  DEDUCTION
  ADDITION
}

// ─── PARTY ────────────────────────────────────────────────────
model Party {
  id             String    @id @default(uuid())
  businessId     String
  partyCode      String              // CUS-0001 or SUP-0001
  name           String
  companyName    String?
  email          String?
  phone          String?
  gstNumber      String?
  type           PartyType @default(CUSTOMER)
  address        String?
  state          String?
  openingBalance Float     @default(0)
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  business  Business  @relation(fields: [businessId], references: [id], onDelete: Cascade)
  invoices  Invoice[]

  @@unique([businessId, partyCode])
  @@index([businessId])
  @@index([businessId, type])
}

enum PartyType {
  CUSTOMER
  SUPPLIER
  BOTH
}

// ─── INVOICE ──────────────────────────────────────────────────
model Invoice {
  id            String        @id @default(uuid())
  businessId    String
  invoiceNumber String                   // INV-2026-0001
  partyId       String
  userBusinessId String
  type          InvoiceType   @default(SALE)
  status        InvoiceStatus @default(DRAFT)
  invoiceDate   DateTime      @default(now())
  dueDate       DateTime?
  subtotal      Float
  totalDiscount Float         @default(0)
  totalGst      Float
  grandTotal    Float
  notes         String?
  pdfUrl        String?
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  business     Business      @relation(fields: [businessId], references: [id], onDelete: Cascade)
  party        Party         @relation(fields: [partyId], references: [id])
  userBusiness UserBusiness  @relation(fields: [userBusinessId], references: [id])
  lineItems    InvoiceLineItem[]

  @@unique([businessId, invoiceNumber])
  @@index([businessId])
  @@index([businessId, createdAt])
  @@index([businessId, status])
}

enum InvoiceType {
  SALE
  PURCHASE
  CREDIT_NOTE
  DEBIT_NOTE
}

enum InvoiceStatus {
  DRAFT
  SENT
  PAID
  PARTIALLY_PAID
  OVERDUE
  CANCELLED
}

// ─── INVOICE LINE ITEMS ───────────────────────────────────────
model InvoiceLineItem {
  id         String  @id @default(uuid())
  invoiceId  String
  productId  String?
  itemId     String
  name       String   // snapshot at time of invoice creation
  quantity   Float
  unit       String
  price      Float    // manually entered or pre-filled from item.basePrice
  weight     Float?   // manually entered
  gstRate    Float
  cgst       Float    @default(0)
  sgst       Float    @default(0)
  igst       Float    @default(0)
  lineTotal  Float

  invoice    Invoice  @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
  product    Product? @relation(fields: [productId], references: [id])
  item       Item     @relation(fields: [itemId], references: [id])

  @@index([invoiceId])
}
```

---

## STEP 7 — Run Prisma migration

```bash
cd server
npx prisma generate
npx prisma migrate dev --name init
```

---
---

# ══════════════════════════════════════════════════════
# PHASE 2 — [USE: CLAUDE CODE]
# ⚡ Lightning Fast Auth + Login UI
# ══════════════════════════════════════════════════════

## What this phase builds
- Supabase Auth integration (sign up, sign in, sign out)
- Session management via Supabase SSR cookies
- Lightning fast login — zero loading on return visits
- Beautiful login/register page using brand colors
- Protected route middleware
- Zustand auth store
- Tenant linking: connects Supabase auth user → Business → UserBusiness table

---

## STEP 1 — Auth store (`client/src/store/authStore.ts`)

```typescript
// Zustand store — manages auth session and business context
// State:
//   session: Supabase Session | null
//   userBusiness: UserBusiness | null   (from our DB)
//   business: Business | null
//   isLoading: boolean
//   isAuthenticated: boolean
//
// Actions:
//   initialize()   → on app load, getSession() from Supabase + fetch userBusiness from API
//   signOut()      → supabase.auth.signOut() + clear state
//   setBusiness()  → set active business context
//
// IMPORTANT:
//   Session is stored by Supabase in httpOnly cookies automatically via @supabase/ssr
//   Do NOT manually store tokens — Supabase handles all of this
//   On return visit, Supabase auto-refreshes session via the cookie
//   This is what makes it ⚡ lightning fast — no login required
```

---

## STEP 2 — Registration flow

### API endpoint: `server/src/routes/auth.routes.ts`

```typescript
// POST /api/auth/register
// Body: { email, password, name, businessName, gstNumber?, phone? }
// Flow:
//   1. Supabase Admin creates auth user (supabase.auth.admin.createUser)
//   2. Create Business record in DB
//   3. Create UserBusiness record linking supabase user.id to Business
//   4. Return: { message: "Check your email to confirm account" }
//
// NOTE: Supabase sends confirmation email automatically
// After confirmation, user can log in

// POST /api/auth/sync-user
// Called after Supabase auth confirms user is logged in
// Body: { supabaseUserId }
// Returns: UserBusiness + Business data
// This syncs client state with our DB
```

---

## STEP 3 — Login page (`client/src/app/(auth)/login/page.tsx`)

Build a stunning login page with these EXACT specs:

**Visual design:**
- Background: `#ffffff`
- Left panel (40% width on desktop): brand panel
  - Background: `#00042C` (dark navy)
  - Large "OPUS" wordmark centered, color `#00D092`
  - Tagline below: "Business. Simplified." in white, 60% opacity
  - Subtle animated gradient orb in background (CSS only, `#00D092` glow)
- Right panel (60% width): login form
  - Clean white background
  - Heading: "Welcome back" — bold, `#00042C`
  - Subtext: "Sign in to your Opus account"
  - Email field with icon
  - Password field with show/hide toggle icon
  - Remember me toggle (uses Supabase's persistent session)
  - Sign In button: background `#00D092`, white text, full width
    - Loading state: spinner animation
    - Success state: checkmark animation before redirect
  - Divider: "— or —"
  - "Create an account" link → `/register`
  - On mobile: single column, brand panel collapses to a header bar

**Auth logic:**
```typescript
// Use Supabase browser client
// const supabase = createClient() from utils/supabase/client.ts
//
// On submit:
// const { data, error } = await supabase.auth.signInWithPassword({ email, password })
// If error: show sonner toast with error.message
// If success: router.push('/dashboard')
// Supabase automatically sets session cookie via @supabase/ssr middleware
// ⚡ Return visits: session cookie auto-validates → instant redirect
```

**Validation (react-hook-form + Zod):**
```typescript
const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})
```

---

## STEP 4 — Register page (`client/src/app/(auth)/register/page.tsx`)

Same split-panel design as login, but with fields:
- Full Name
- Email
- Password + Confirm Password
- Business Name
- GST Number (optional, 15-char alphanumeric, validated)
- Phone (optional)
- Create Account button → calls `POST /api/auth/register`
- After success: show "Check your email to verify your account" screen

---

## STEP 5 — Auth middleware (update `client/middleware.ts`)

```typescript
// Full middleware with Supabase session check:
// 1. createClient(request) from utils/supabase/middleware
// 2. supabase.auth.getUser() — validates session from cookie
// 3. If user exists and hits /login or /register → redirect to /dashboard
// 4. If user is null and hits protected route → redirect to /login
// 5. Protected routes: /dashboard, /products, /items, /parties, /invoices, /reports
// 6. Always return supabaseResponse (allows Supabase to refresh session cookie)
```

---

## STEP 6 — Tenant middleware (`server/src/middleware/tenant.middleware.ts`)

```typescript
// Every API request from client carries the Supabase session token in Authorization header
// This middleware:
// 1. Extracts Bearer token from Authorization header
// 2. Verifies token with Supabase: supabase.auth.getUser(token)
// 3. Gets supabaseUserId from user.id
// 4. Looks up UserBusiness in DB: WHERE supabaseUserId = ? AND businessId = ?
// 5. Injects req.businessId and req.userBusinessId into request
// 6. ALL controllers use req.businessId in EVERY query
// 7. If token invalid or no UserBusiness found: return 401
//
// This is the privacy wall — user A cannot access user B's data
// Even if they have user B's productId, the query returns 404 due to businessId mismatch
```

---
---

# ══════════════════════════════════════════════════════
# PHASE 3 — [USE: GEMINI FLASH 2.5 (HIGH)]
# Product → Item Engine + Shared Detection + Deduction
# ══════════════════════════════════════════════════════

## What this phase builds
- Complete Product CRUD with auto-generated PRD-XXXX codes
- Complete Item CRUD with auto-generated ITM-XXXX codes
- Shared item auto-detection engine
- Per-item deduction service (strict rule enforcement)
- Product tree visual UI component
- Deduction modal UI

---

## STRICT RULES — READ BEFORE WRITING ANY CODE

```
SHARED DETECTION:
→ When addItemToProduct(productId, itemId) is called:
   → Check if itemId already exists in any OTHER productItem record in same business
   → If YES: UPDATE ALL productItems WHERE itemId = ? SET isShared = true
   → If NO: insert with isShared = false

→ When removeItemFromProduct(productId, itemId) is called:
   → DELETE the productItem record
   → Count remaining productItems WHERE itemId = ? (across all products in business)
   → If count is 1: UPDATE that remaining record SET isShared = false
   → If count is 0 or 2+: no change needed

DEDUCTION RULE:
→ applyDeductionToProduct(productId, amount, reason) called:
   → Get ALL itemIds in this product via ProductItem table
   → For EACH itemId: INSERT PriceAdjustment { itemId, productId, amount, reason }
   → Each record has the FULL amount (not divided)
   → Example: 3 items, ₹1600 → 3 PriceAdjustment records each with amount=1600
   → NEVER: divide 1600 by 3 = 533 per item (this is WRONG)
```

---

## STEP 1 — ID Generator (`server/src/utils/idGenerator.ts`)

```typescript
// generateProductCode(businessId): 
//   → Count existing products for this business → pad to 4 digits → "PRD-0001"
//
// generateItemCode(businessId):
//   → Count existing items for this business → pad to 4 digits → "ITM-0001"
//
// generatePartyCode(businessId, type):
//   → type CUSTOMER → "CUS-0001"
//   → type SUPPLIER → "SUP-0001"
//
// generateInvoiceNumber(businessId, year):
//   → "INV-2026-0001" → count invoices for this business in this year
```

---

## STEP 2 — Item Service (`server/src/services/item.service.ts`)

```typescript
// createItem(data, businessId)
//   → generate itemCode via idGenerator
//   → save to DB
//   → return full item

// getAllItems(businessId, filters?)
//   → filters: { shared?: boolean, lowStock?: boolean, search?: string }
//   → return items with productItems count (to show which products they belong to)

// getItemById(itemId, businessId)
//   → return item + array of products it belongs to + recent adjustments

// updateItem(itemId, data, businessId)
//   → only allowed fields: name, description, unit, basePrice, weight, gstRate, hsnCode, lowStockAlert
//   → businessId must match (tenant check)

// deleteItem(itemId, businessId)
//   → check: if item has any invoiceLineItems → block with error
//   → check: if item has active productItems → remove those first or block
//   → then delete

// getSharedItems(businessId)
//   → return items where any productItem.isShared = true

// adjustStock(itemId, businessId, delta, reason)
//   → currentStock += delta (can be negative)
//   → floor at 0

// getPriceAdjustmentHistory(itemId, businessId)
//   → return all PriceAdjustment records for this item, newest first
```

---

## STEP 3 — Product Service (`server/src/services/product.service.ts`)

```typescript
// createProduct(data, businessId)
//   → generate productCode
//   → save to DB

// getAllProducts(businessId)
//   → return products with item count

// getProductWithItems(productId, businessId)
//   → return product + all items in it + isShared flag per item

// addItemToProduct(productId, itemId, businessId)
//   → SHARED DETECTION LOGIC (see rules above)
//   → create ProductItem record
//   → update isShared flags as needed

// removeItemFromProduct(productId, itemId, businessId)
//   → delete ProductItem
//   → re-evaluate isShared for remaining records

// applyDeductionToProduct(productId, amount, reason, businessId)
//   → STRICT DEDUCTION LOGIC (see rules above)
//   → create one PriceAdjustment per item, each with full amount

// deleteProduct(productId, businessId)
//   → delete productItems first (cascade handles this)
//   → delete product
```

---

## STEP 4 — API Routes

```typescript
// server/src/routes/item.routes.ts
// All routes protected by auth.middleware + tenant.middleware

// POST   /api/items                      → createItem
// GET    /api/items                      → getAllItems (?shared=true, ?lowStock=true, ?search=)
// GET    /api/items/:id                  → getItemById
// PUT    /api/items/:id                  → updateItem
// DELETE /api/items/:id                  → deleteItem
// GET    /api/items/:id/adjustments      → getPriceAdjustmentHistory
// PATCH  /api/items/:id/stock            → adjustStock (body: { delta, reason })

// server/src/routes/product.routes.ts
// POST   /api/products                   → createProduct
// GET    /api/products                   → getAllProducts
// GET    /api/products/:id               → getProductWithItems
// PUT    /api/products/:id               → updateProduct
// DELETE /api/products/:id               → deleteProduct
// POST   /api/products/:id/items         → addItemToProduct (body: { itemId })
// DELETE /api/products/:id/items/:itemId → removeItemFromProduct
// POST   /api/products/:id/deduct        → applyDeductionToProduct (body: { amount, reason })
```

---

## STEP 5 — Product Tree UI (`client/src/components/products/ProductTree.tsx`)

Visual tree component:

```
Design spec:
┌─────────────────────────────────────────────────┐
│  PRD-0001                          [+ Add Item]  │
│  ┌─────────────────────────────────────────────┐ │
│  │ Product Name                    [⊖ Deduct] │ │
│  │ background: #00042C  text: white             │ │
│  └─────────────────────────────────────────────┘ │
│         │           │           │                 │
│  ┌────────────┐ ┌────────────┐ ┌────────────────┐│
│  │ ITM-0001   │ │ ITM-0002   │ │ ITM-0003       ││
│  │ Item Name  │ │ Item Name  │ │ Item Name      ││
│  │            │ │⟳ SHARED   │ │                ││
│  │            │ │#00D092 bdg │ │                ││
│  └────────────┘ └────────────┘ └────────────────┘│
└─────────────────────────────────────────────────┘
```

Behavior:
- Shared items have a `#00D092` left border + "⟳ Shared" badge
- Click shared item → tooltip shows which other products share it
- Connecting lines from product to items (SVG or CSS)
- Framer Motion: items animate in with stagger when product expands
- [⊖ Deduct] button opens DeductionModal
- [+ Add Item] opens item selector dialog

---

## STEP 6 — Deduction Modal (`client/src/components/items/DeductionModal.tsx`)

```
UI layout:

  ┌──────────────────────────────────────────────┐
  │  Apply Deduction — Product Name              │
  ├──────────────────────────────────────────────┤
  │  Deduction Amount (₹)                        │
  │  [          1600          ]                  │
  │                                              │
  │  Reason (optional)                           │
  │  [  e.g. Material cost adjustment  ]         │
  │                                              │
  │  Preview — this will be applied to:          │
  │  ┌──────────────────────────────────────┐    │
  │  │ ✓ ITM-0001 · Item Name  →  -₹1600   │    │
  │  │ ✓ ITM-0002 · Item Name  →  -₹1600   │    │
  │  │ ✓ ITM-0003 · Item Name  →  -₹1600   │    │
  │  └──────────────────────────────────────┘    │
  │                                              │
  │  ⚠ Each item receives the full ₹1600        │
  │    (not split across items)                  │
  │                                              │
  │  [Cancel]              [Apply Deduction]     │
  └──────────────────────────────────────────────┘

- Amount updates the preview in real-time
- Confirm button calls POST /api/products/:id/deduct
- Success: sonner toast "Deduction applied to 3 items"
- Each item card in the tree shows updated effective price after
```

---
---

# ══════════════════════════════════════════════════════
# PHASE 4 — [USE: CLAUDE CODE]
# Party Management + GST Engine + Invoice Builder
# ══════════════════════════════════════════════════════

## What this phase builds
- Party CRUD (customers and suppliers)
- Full CGST/SGST/IGST auto-calculation engine
- Invoice builder UI (full form with live GST calculation)
- Invoice preview (professional PDF-ready layout)
- PDF generation via Puppeteer → stored in Supabase Storage

---

## STEP 1 — Party Service

```typescript
// server/src/services/party.service.ts

// createParty(data, businessId)
//   → generate partyCode: CUS-XXXX for CUSTOMER, SUP-XXXX for SUPPLIER
//   → save to DB

// getAllParties(businessId, type?)
//   → filter by: CUSTOMER | SUPPLIER | BOTH | (all)
//   → include outstanding balance calculation:
//      receivable = sum(SALE invoices grandTotal) - sum(payments received)
//      payable    = sum(PURCHASE invoices grandTotal) - sum(payments made)

// getPartyById(partyId, businessId)
//   → party details + all invoices + running balance

// getPartyLedger(partyId, businessId, from?, to?)
//   → chronological list of all transactions (invoices, payments)
//   → running balance column

// updateParty(partyId, data, businessId)
// deleteParty(partyId, businessId)
//   → block if party has invoices
```

---

## STEP 2 — GST Engine (`server/src/services/gst.service.ts`)

```typescript
// COMPLETE GST AUTO-CALCULATION:

// detectSupplyType(businessState: string, partyState: string): 'INTRA' | 'INTER'
//   → same state code → INTRA (CGST + SGST)
//   → different state code → INTER (IGST only)

// calculateLineItemGST(price, qty, gstRate, supplyType):
//   → taxableAmount = price * qty
//   → if INTRA:
//        cgst = taxableAmount * (gstRate / 2) / 100
//        sgst = taxableAmount * (gstRate / 2) / 100
//        igst = 0
//   → if INTER:
//        cgst = 0
//        sgst = 0
//        igst = taxableAmount * gstRate / 100
//   → lineTotal = taxableAmount + cgst + sgst + igst
//   → return { taxableAmount, cgst, sgst, igst, lineTotal }

// calculateInvoiceTotals(lineItems, supplyType):
//   → subtotal = sum(taxableAmounts)
//   → totalCGST = sum(cgst)
//   → totalSGST = sum(sgst)
//   → totalIGST = sum(igst)
//   → grandTotal = subtotal + totalCGST + totalSGST + totalIGST
//   → return full breakdown

// Client-side mirror: client/src/lib/gst.ts
//   → Same functions for live UI calculation (no API call needed for preview)
//   → Synced with server logic exactly
```

---

## STEP 3 — Invoice Service

```typescript
// server/src/services/invoice.service.ts

// createInvoice(data, businessId, userBusinessId):
//   → generate invoiceNumber: INV-2026-XXXX (per-business counter, per-year)
//   → detect supplyType from business.state vs party.state
//   → for each lineItem: calculateLineItemGST
//   → calculateInvoiceTotals
//   → USE DB TRANSACTION:
//      1. Insert Invoice record
//      2. Insert all InvoiceLineItem records
//      3. For each item: currentStock -= quantity (deduct stock)
//   → return full invoice with all totals

// getInvoiceById(invoiceId, businessId)
//   → invoice + party + lineItems + GST breakdown

// listInvoices(businessId, filters)
//   → filters: { status, type, partyId, from, to, search }
//   → pagination: { page, limit }

// updateInvoiceStatus(invoiceId, status, businessId)
//   → if status changes to CANCELLED: restore stock for all lineItems

// generateInvoicePDF(invoiceId, businessId)
//   → get invoice data
//   → call pdf.service.generatePDF(invoiceData)
//   → upload to Supabase Storage: invoices/{businessId}/{invoiceNumber}.pdf
//   → save pdfUrl to invoice record
//   → return pdfUrl
```

---

## STEP 4 — Invoice Builder UI

### File: `client/src/components/invoices/InvoiceBuilder.tsx`

```
Full invoice creation form layout:

┌──────────────────────────────────────────────────────────┐
│ OPUS                                     INV-2026-XXXX   │
│ [Business Name]                          [Date: ──────]  │
├──────────────────────────────────────────────────────────┤
│ Bill To:                                                  │
│ [Search party by name or CUS-XXXX ▼]                    │
│                                                          │
│ Invoice Type: [SALE ▼]   Due Date: [──────]             │
├──────────────────────────────────────────────────────────┤
│ #  Item            Qty  Unit  Price(₹)  Weight  GST%  × │
│ 1  [search ITM ▼]  [__] [__]  [_____]   [___]  [__]  × │
│ 2  [search ITM ▼]  [__] [__]  [_____]   [___]  [__]  × │
│ [+ Add Line Item]                                        │
├──────────────────────────────────────────────────────────┤
│                               Subtotal:    ₹ 10,000      │
│                               CGST (9%):   ₹    900      │
│                               SGST (9%):   ₹    900      │
│                               Grand Total: ₹ 11,800      │
├──────────────────────────────────────────────────────────┤
│ Notes: [__________________________________]              │
│ [Save Draft]          [Preview & PDF]      [Send]        │
└──────────────────────────────────────────────────────────┘

Requirements:
→ Item search: type to search by name or itemCode
→ When item selected: pre-fill price from item.basePrice (user can override)
→ Weight: blank by default, always manually entered
→ GST: pre-filled from item.gstRate (user can override)
→ All calculations live (no API call) using client/src/lib/gst.ts
→ Grand total updates on every keystroke
→ Add / remove line items with smooth animation
→ Save Draft → POST /api/invoices with status: DRAFT
→ Preview PDF → opens InvoicePreview in full-screen modal
→ Send → save as SENT + trigger PDF generation + WhatsApp (Phase 5)
```

---

## STEP 5 — Invoice Preview + PDF

### File: `client/src/components/invoices/InvoicePreview.tsx`

Professional invoice layout (also used as PDF template):

```
┌──────────────────────────────────────────────────────────┐
│  [OPUS LOGO]              TAX INVOICE                    │
│  Business Name            Invoice No: INV-2026-0001      │
│  GST: 27AABCA1234A1Z5    Date: 23 May 2026              │
│  Address                  Due: 30 May 2026               │
├──────────────────────────────────────────────────────────┤
│  Bill To:                                                │
│  Party Company Name                                      │
│  GST: XXXXXXXXXXXXX                                      │
│  Address, State                                          │
├──────────────────────────────────────────────────────────┤
│  # │ Description │ HSN  │ Qty │ Unit │ Price │ GST │ Amt │
│  1 │ Item Name   │ XXXX │  10 │  pcs │ 1,000 │ 18% │ ...│
├──────────────────────────────────────────────────────────┤
│                    Taxable Amount:        ₹ 10,000       │
│                    CGST @ 9%:             ₹    900       │
│                    SGST @ 9%:             ₹    900       │
│                    Grand Total:           ₹ 11,800       │
│                                                          │
│  Amount in words: Rupees Eleven Thousand Eight Hundred   │
├──────────────────────────────────────────────────────────┤
│  Bank: HDFC Bank   A/C: XXXXXXXX   IFSC: HDFC0000XXX    │
│                                    Authorised Signature  │
│                        [________________]                │
└──────────────────────────────────────────────────────────┘

→ Header bar: background #00042C, text white
→ Totals section: #00D092 accent on Grand Total
→ Print-ready: A4 size, proper margins
```

### File: `server/src/services/pdf.service.ts`

```typescript
// generatePDF(invoiceData):
//   → Puppeteer launches headless browser
//   → Renders InvoicePreview HTML (inline CSS, no external deps)
//   → page.pdf({ format: 'A4', printBackground: true })
//   → Returns PDF as Buffer

// uploadPDF(pdfBuffer, businessId, invoiceNumber):
//   → Upload to Supabase Storage:
//      bucket: 'invoices'
//      path: '{businessId}/{invoiceNumber}.pdf'
//   → Return public URL
//   → Update invoice.pdfUrl in DB
```

---
---

# ══════════════════════════════════════════════════════
# PHASE 5 — [USE: GEMINI FLASH 2.5 (HIGH)]
# Dashboard + Reports + Stock UI + Sidebar
# ══════════════════════════════════════════════════════

## What this phase builds
- Main dashboard with KPIs and charts
- All report endpoints + UI
- Stock management UI
- Full sidebar navigation
- Loading skeletons for all pages

---

## STEP 1 — Dashboard page (`client/src/app/(dashboard)/dashboard/page.tsx`)

```typescript
// Server component — fetch initial data server-side for speed
// Use createClient(cookieStore) from utils/supabase/server.ts to get session
// Then fetch from Express API with session token

// KPI CARDS (top row, 4 cards):
//   1. Total Sales This Month (₹) — with % change vs last month
//      → green arrow if positive, red if negative
//   2. Outstanding Receivables (₹)
//      → total unpaid SALE invoices
//   3. Total Parties
//      → customers + suppliers count
//   4. Low Stock Items
//      → count of items where currentStock <= lowStockAlert
//      → clicking navigates to /items?filter=lowStock

// CHARTS (Recharts, color #00D092):
//   1. Sales Trend — LineChart — last 30 days daily sales
//   2. Top 5 Products by Revenue — BarChart — horizontal
//   3. Invoice Status — PieChart — PAID/PENDING/OVERDUE/DRAFT

// RECENT ACTIVITY (two columns):
//   Left: Last 5 invoices
//     → invoice number, party name, amount, status badge, date
//   Right: Low stock alerts
//     → item name, current stock, unit, threshold
//     → "Restock" button → opens adjust stock modal
```

---

## STEP 2 — Report endpoints (`server/src/routes/report.routes.ts`)

```typescript
// GET /api/reports/sales
//   → Query params: from, to, partyId (optional)
//   → Returns: totalRevenue, invoiceCount, avgInvoiceValue, topItems[], dailyBreakdown[]

// GET /api/reports/stock
//   → Returns: all items with currentStock, value (stock × basePrice), status
//   → Groups: OK / LOW / OUT_OF_STOCK

// GET /api/reports/party-ledger/:partyId
//   → Returns: all invoices + payments chronologically + running balance

// GET /api/reports/gstr1
//   → Query params: month (1-12), year
//   → Returns: B2B sales grouped by party GSTIN
//   → Also: GET /api/reports/gstr1/export → returns Excel file (ExcelJS)
//      → Excel columns: GSTIN, Party Name, Invoice No, Date, Taxable, CGST, SGST, IGST, Total

// GET /api/reports/profit-loss
//   → Query params: from, to
//   → Sales revenue (SALE invoices) - Purchase cost (PURCHASE invoices) = gross profit
```

---

## STEP 3 — Reports UI (`client/src/app/(dashboard)/reports/page.tsx`)

```
Tab layout:
  [Sales Report] [Stock Report] [Party Ledger] [GST Report]

Sales Report tab:
  → Date range picker (from - to)
  → Summary cards: Revenue, Invoice Count, Avg Value
  → Line chart: daily revenue in range
  → Table: top items by revenue

Stock Report tab:
  → Summary: Total Items, Low Stock count, Out of Stock count
  → Table: all items with stock level, color-coded status
  → Export to Excel button

GST Report tab (GSTR-1):
  → Month + Year picker
  → Table: GSTIN, party, invoices, taxable, CGST, SGST, IGST
  → [Export Excel] button → downloads GSTR-1 ready file
```

---

## STEP 4 — Stock Management UI (`client/src/app/(dashboard)/items/page.tsx`)

```
Header:
  [Search items...]  [+ New Item]  [Low Stock Only ⬛]  [Shared Only ⬛]

Table columns:
  itemCode | name | unit | basePrice | currentStock | threshold | status | actions

Status badges:
  ● OK (green)  ● Low Stock (orange)  ● Out of Stock (red)

Row actions:
  [Edit]  [Adjust Stock]  [View History]  [Delete]

Adjust Stock modal:
  → Item: ITM-XXXX · Name
  → Current stock: 15 pcs
  → Adjustment: [+ Add] / [- Remove] toggle
  → Quantity: [___]
  → Reason: [___________________]
  → [Confirm] → PATCH /api/items/:id/stock

View History modal:
  → List of all PriceAdjustment records for this item
  → Date, product context, amount, reason
```

---

## STEP 5 — Sidebar (`client/src/components/dashboard/Sidebar.tsx`)

```
Design:
  → Width: 260px expanded, 72px collapsed
  → Background: #00042C (dark navy)
  → Logo: "OPUS" in #00D092, bold, top-left
  → Toggle collapse button: right edge, icon-only

Navigation items:
  ┌─────────────────────────────────┐
  │  ▣ OPUS                    ◀   │
  ├─────────────────────────────────┤
  │  ⊞  Dashboard                   │
  │  ▤  Invoices             ▸      │
  │     ├─ All Invoices             │
  │     └─ Create New              │
  │  ◫  Products             ▸      │
  │     ├─ All Products             │
  │     └─ Items                   │
  │  ◎  Parties              ▸      │
  │     ├─ Customers               │
  │     └─ Suppliers               │
  │  ▦  Reports                     │
  ├─────────────────────────────────┤
  │  [Avatar] Aniket Prasad         │
  │           Addagrip India        │
  │  [Logout]                       │
  └─────────────────────────────────┘

Active state:
  → Left border: 3px solid #00D092
  → Background: rgba(0, 208, 146, 0.08)
  → Text: white (full opacity)

Inactive state:
  → Text: white 60% opacity
  → Hover: white 85% opacity + subtle bg

Animation: Framer Motion slide + fade on expand/collapse
Mobile: overlay drawer, hamburger in header
```

---

## STEP 6 — Loading skeletons

For every page, create a `loading.tsx` with skeleton:
```typescript
// dashboard/loading.tsx → 4 skeleton KPI cards + 2 chart skeletons
// products/loading.tsx  → skeleton product grid
// items/loading.tsx     → skeleton table rows
// invoices/loading.tsx  → skeleton table rows
// parties/loading.tsx   → skeleton table rows
// reports/loading.tsx   → skeleton tabs + chart
// Use shadcn Skeleton component with brand-appropriate sizing
```

---
---

# ══════════════════════════════════════════════════════
# PHASE 6 — [USE: CLAUDE CODE]
# Security Hardening + Error Handling + Final Polish
# ══════════════════════════════════════════════════════

## What this phase builds
- Rate limiting and security headers
- Centralized error handling + Winston logging
- WhatsApp / email invoice delivery
- Performance optimizations + DB indexes
- Full QA checklist

---

## STEP 1 — Rate limiting (`server/src/middleware/rateLimit.middleware.ts`)

```typescript
import rateLimit from 'express-rate-limit'

// Auth routes: 5 attempts per 15 min per IP
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
  standardHeaders: true,
})

// General API: 100 req/min per IP
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
})

// PDF generation: 10 req/min (expensive)
export const pdfLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'PDF generation limit reached. Wait 1 minute.' },
})

// Apply in index.ts:
// app.use('/api/auth', authLimiter)
// app.use('/api', apiLimiter)
// app.use('/api/invoices/*/pdf', pdfLimiter)
```

---

## STEP 2 — Security headers (`server/src/index.ts`)

```typescript
import helmet from 'helmet'
import cors from 'cors'

app.use(helmet())

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}))

// All Zod schemas strip unknown fields (already configured in validate middleware)
// Prisma uses parameterized queries by default — SQL injection impossible
// All routes check businessId from tenant middleware — tenant isolation guaranteed
```

---

## STEP 3 — Centralized error handling

### File: `server/src/utils/response.ts`
```typescript
// success(res, data, message?, statusCode = 200)
// error(res, message, statusCode = 500, details?)
// notFound(res, resource)    → 404 with resource name
// unauthorized(res)          → 401
// forbidden(res)             → 403
// validationError(res, errors) → 422 with Zod error array

// All API responses follow this shape:
// { success: true/false, message: string, data?: any, errors?: any[] }
```

### File: `server/src/index.ts` (global error handler)
```typescript
// Global unhandled rejection catch
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason)
})

// Express error middleware (last app.use)
app.use((err, req, res, next) => {
  logger.error(err)
  res.status(500).json({ success: false, message: 'Internal server error' })
})

// 404 handler (before error middleware)
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.path} not found` })
})
```

---

## STEP 4 — Winston logger (`server/src/config/`)

```typescript
// logger.ts:
// → Console: colorized, timestamp
// → File: logs/error.log (errors only)
// → File: logs/combined.log (all)
// → Morgan middleware uses logger.stream for HTTP request logging
// → Log format: [TIMESTAMP] [LEVEL] [METHOD] [PATH] - message
```

---

## STEP 5 — WhatsApp + Email invoice delivery

### File: `server/src/services/notification.service.ts`

```typescript
// sendInvoiceWhatsApp(invoiceId, businessId):
//   → Get invoice with party details + pdfUrl
//   → Use Twilio WhatsApp API
//   → Message template:
//      "Hello [PartyName], please find your invoice [INV-2026-XXXX]
//       from [BusinessName] for ₹[grandTotal].
//       Download: [pdfUrl]
//       Due: [dueDate]"
//   → Send to party.phone

// sendInvoiceEmail(invoiceId, businessId):
//   → Use Nodemailer
//   → Subject: "Invoice [INV-2026-XXXX] from [BusinessName]"
//   → Body: professional HTML email with invoice summary
//   → Attachment: PDF from Supabase Storage URL
//   → Send to party.email

// Add to invoice routes:
// POST /api/invoices/:id/send/whatsapp
// POST /api/invoices/:id/send/email
```

---

## STEP 6 — DB performance indexes (add to `schema.prisma`)

These are already in the schema from Phase 1. Verify all exist:

```prisma
// Business: @@index([email])
// UserBusiness: @@index([supabaseUserId]), @@index([businessId])
// Product: @@index([businessId])
// Item: @@index([businessId])
// ProductItem: @@index([itemId])
// Party: @@index([businessId]), @@index([businessId, type])
// Invoice: @@index([businessId]), @@index([businessId, createdAt]), @@index([businessId, status])
// InvoiceLineItem: @@index([invoiceId])

// Run: npx prisma migrate dev --name add-indexes
```

---

## STEP 7 — Client error boundaries

```typescript
// client/src/app/error.tsx (global)
//   → "Something went wrong" with retry button
//   → Log error to console in dev

// client/src/app/(dashboard)/layout.tsx
//   → Wrap children in React ErrorBoundary
//   → Use sonner toast for API errors (configure in root layout)

// client/src/lib/api.ts (Axios instance)
//   → baseURL: process.env.NEXT_PUBLIC_API_URL
//   → interceptor: attach Supabase session token to every request
//      → const { data: { session } } = await supabase.auth.getSession()
//      → config.headers.Authorization = `Bearer ${session?.access_token}`
//   → response interceptor: on 401 → redirect to /login
//   → response interceptor: on any error → show sonner toast
```

---

## STEP 8 — Supabase MCP setup (run in terminal, not in code)

```bash
# Add Supabase MCP to Claude Code for database introspection
claude mcp add --scope project --transport http supabase \
  "https://mcp.supabase.com/mcp?project_ref=vfhoqngijnjkkbykzwmu"

# Then authenticate
claude /mcp

# Install Supabase agent skills for better AI assistance
npx skills add supabase/agent-skills
```

---

## STEP 9 — Final QA Checklist

```
AUTH:
[ ] Register creates Business + UserBusiness in DB
[ ] Supabase sends confirmation email
[ ] Login sets session cookie (Supabase SSR)
[ ] Return visit: instant redirect to dashboard (no login screen)
[ ] Logout clears Supabase session + redirects to /login
[ ] Protected routes return 401 / redirect without session

MULTI-TENANCY:
[ ] User A cannot access User B's products (businessId mismatch → 404)
[ ] All API responses filtered by businessId
[ ] tenant.middleware present on ALL /api/* routes

PRODUCT → ITEM ENGINE:
[ ] New product generates PRD-XXXX code
[ ] New item generates ITM-XXXX code
[ ] Adding same item to 2 products → isShared = true on both records
[ ] Removing item from 1 product → isShared re-evaluated correctly
[ ] Deduction of ₹1600 → 3 items → 3 PriceAdjustment records each with amount=1600
[ ] Deduction does NOT split the amount across items

INVOICE:
[ ] GST auto-calculated live in UI (no API call)
[ ] CGST+SGST for intra-state, IGST for inter-state
[ ] Stock deducted on invoice CREATED
[ ] Stock restored on invoice CANCELLED
[ ] PDF generated and URL saved to invoice.pdfUrl
[ ] PDF accessible via Supabase Storage URL
[ ] InvoiceNumber unique per business per year

REPORTS:
[ ] Sales report filters by date range correctly
[ ] GSTR-1 Excel export downloads and opens in Excel
[ ] Stock report shows correct low-stock flags

SECURITY:
[ ] Rate limiter blocks after 5 auth attempts
[ ] Helmet headers present on all responses
[ ] Unknown fields stripped by Zod on all POST/PUT routes
[ ] No sensitive data in client-side logs or error messages
```

---

*Opus — Built by UniCord Tech (UCT)*
*Aniket Prasad + Alok Bhuyan*
*Project folder: `Opus/client/` + `Opus/server/`*
