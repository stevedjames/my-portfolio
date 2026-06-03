# Steve D James — Developer Portfolio

A full-stack Next.js portfolio with secure admin CMS and ATS-compliant PDF resume generator.

## Quick Start

### 1. Configure Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Copy `.env.local.example` to `.env.local` and fill in your keys:
   ```bash
   cp .env.local.example .env.local
   ```
3. Open Supabase → **SQL Editor** → paste and run the contents of `supabase/schema.sql`
   - This creates all tables, RLS policies, and pre-seeds your career history
4. In Supabase → **Authentication** → **Users** → **Invite user**  
   Add `stevedjames1999@gmail.com` and set a password

### 2. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your portfolio.

## Admin Portal

Navigate to `/admin/login` and sign in with your Supabase Auth credentials.

**Admin features:**
- Manage Experience, Education, Skills, Projects, Publications
- Toggle `Show on Portfolio` / `Include in Resume` per entry and per bullet point
- Download your ATS resume PDF directly from the dashboard

## Deployment (Vercel)

```bash
npm install -g vercel
vercel
```

Set these environment variables in your Vercel project:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`  
- `SUPABASE_SERVICE_ROLE_KEY`

In Supabase → **Authentication** → **URL Configuration** → add your Vercel domain to allowed origins.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript |
| Styling | Tailwind CSS + Custom CSS Variables |
| Animations | Framer Motion |
| Backend | Supabase (Postgres + Auth) |
| PDF | @react-pdf/renderer |
| Icons | Lucide React |
| Deploy | Vercel |
