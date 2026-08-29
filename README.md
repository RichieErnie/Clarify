# Clarify

A client & project management tool for small agencies and studios. Track
clients, their projects, and the tasks under each project — with a clean,
modern dashboard.

Portfolio project. Built with the App Router, server-side data access, and
strict per-user tenant isolation.

## Stack

- **Next.js** (App Router, TypeScript) — deployed on Vercel
- **Auth.js (NextAuth)** — Credentials provider, self-managed bcrypt hashing
- **Prisma** ORM
- **PostgreSQL** via Supabase (pooled connection at runtime, direct connection for migrations)
- **Tailwind CSS** + **shadcn/ui**
- **Geist** font · **lucide-react** icons · **Recharts** for the dashboard chart

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure the database. Copy the example env file and fill in your Supabase
   connection strings (Supabase dashboard → **Connect** → **ORMs** → **Prisma**):

   ```bash
   cp .env.example .env
   # then edit .env: set DATABASE_URL (pooled, 6543) and DIRECT_URL (direct, 5432)
   ```

3. Run the initial migration (creates the tables in Supabase):

   ```bash
   npx prisma migrate dev --name init
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Data model

`User` → owns many `Client` → each has many `Project` → each has many `Task`.
See [`prisma/schema.prisma`](prisma/schema.prisma).

## Connection pooling

`DATABASE_URL` uses Supabase's pooled connection (PgBouncer, port 6543) for the
runtime Prisma Client. `DIRECT_URL` uses the direct connection (port 5432) and
is used only by `prisma migrate`. Both are wired up in `schema.prisma`.
