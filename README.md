# Neb.ai — Multi-Tenant Business Management SaaS

**Built by UniCord Tech (UCT) — Aniket Prasad + Alok Bhuyan**

## Tech Stack
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL via Supabase
- **ORM**: Prisma
- **Auth**: Supabase Auth + SSR
- **Storage**: Supabase Storage

## Brand Colors
- Primary: `#7C3AED`
- Secondary: `#0B0A16`

## Core Business Rules
1. Every Product has a unique auto-generated code: `PRD-0001`, `PRD-0002` ...
2. Every Item has a unique auto-generated code: `ITM-0001`, `ITM-0002` ...
3. An Item CAN belong to multiple Products (shared item)
4. When the same `item_id` appears in 2+ products, system auto-sets `isShared = true`
5. **DEDUCTION RULE (critical)**: Deduct ₹1600 from a Product = each item individually gets -₹1600 (NOT split)
6. Every User sees ONLY their own business data (multi-tenant isolation)
7. Price and weight on every item are MANUALLY entered by the user
8. Auth is handled by Supabase Auth (not custom JWT)
9. Database is Supabase PostgreSQL accessed via Prisma ORM

## Project Structure
```
Neb.ai/
├── client/   ← Next.js 14 Frontend
└── server/   ← Node.js + Express Backend
```

## Getting Started

### Client
```bash
cd client
npm run dev
```

### Server
```bash
cd server
npm run dev
```

## Environment Setup

### client/.env.local
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### server/.env
```
DATABASE_URL=...
DIRECT_URL=...
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
PORT=5000
```
