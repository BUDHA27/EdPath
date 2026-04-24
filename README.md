# EdPath

> A scholarship & government scheme finder for Indian students that matches aid
> to a student's profile and visualises the projected economic impact of further
> education on lifetime earnings.

**Theme:** _Quality education as a tool for social and economic growth._
**Built for:** BTech CSE minor project.

EdPath demonstrates the education-growth link by (a) connecting students to
real scholarships, skill programs, and loans across India, and (b) projecting,
in rupees, what completing further education means for a 30-year career.

---

## Screenshots

_Add screenshots here after running the app locally:_

- [ ] Landing page (`/`)
- [ ] Schemes browser (`/schemes`)
- [ ] Scheme detail page (`/schemes/[slug]`)
- [ ] Dashboard with profile ring and matches (`/dashboard`)
- [ ] Income-impact calculator with Recharts line (`/impact`)
- [ ] Applications kanban board (`/applications`)
- [ ] About page with two charts (`/about`)
- [ ] Admin panel (`/admin`)

---

## Tech stack

| Layer          | Choice                                    | Why                                                                  |
| -------------- | ----------------------------------------- | -------------------------------------------------------------------- |
| Framework      | **Next.js 16** (App Router)               | Server components, file-system routing, API routes in one codebase.  |
| Language       | **TypeScript (strict)**                   | Type-safe domain model across forms, APIs, and the DB.               |
| Styling        | **Tailwind CSS 4** + hand-built shadcn/ui | Minimalist, Apple/Linear/Vercel-level clean. Tokenised theme.        |
| ORM            | **Prisma 6** + **SQLite**                 | Zero-config local DB; Postgres swap is a 2-line `schema.prisma` change. |
| Auth           | **NextAuth.js v4** (Credentials)          | Email + bcrypt password, JWT sessions, role-based access.            |
| Validation     | **Zod 4** + **React Hook Form 7**         | One schema, client + server.                                         |
| Charts         | **Recharts 3**                            | Composable React charting — line, bar, scatter.                      |
| Icons          | **Lucide React**                          | Clean, consistent iconography.                                       |
| Theming        | **next-themes**                           | Light/dark with system detection, no FOUC.                           |
| Package mgr    | **pnpm**                                  | Fast, disk-efficient.                                                |

---

## Architecture

```
┌─────────────────────── Browser (React 19) ──────────────────────┐
│  Client components (forms, charts, interactive widgets)          │
│  Server components (pages, layouts — rendered on server)         │
└───────────────────────────┬──────────────────────────────────────┘
                            │  fetch / Server Actions
┌───────────────────────────▼──────────────────────────────────────┐
│                  Next.js App Router (Node.js)                    │
│                                                                  │
│  ┌── Middleware ────┐  ┌── Route handlers ─┐  ┌── RSC layer ──┐  │
│  │  JWT gate for    │  │  /api/*           │  │  Page props,  │  │
│  │  /dashboard etc. │  │  REST for CRUD    │  │  prefetched DB│  │
│  └────────┬─────────┘  └─────────┬─────────┘  └────────┬──────┘  │
│           │                      │                     │         │
│           └──────────────────────▼─────────────────────┘         │
│                        lib/* (auth, db, matching, impact)        │
└───────────────────────────┬──────────────────────────────────────┘
                            │  Prisma client (singleton)
┌───────────────────────────▼──────────────────────────────────────┐
│               SQLite dev.db  (Postgres-ready schema)             │
│   User · StudentProfile · Scheme · Bookmark · Application        │
└──────────────────────────────────────────────────────────────────┘
```

### Core modules

- **Matching engine** — `src/lib/matching.ts` — weighted eligibility scoring
  (income 30 · category 25 · state 15 · level 15 · gender 10 · special 5).
  Returns a 0–100 match score and per-criterion breakdown.
- **Impact projection** — `src/lib/impact.ts` — 30-year cumulative-earnings
  simulator with compounding real wage growth per education level, seeded
  from PLFS 2022–23 / Mincer literature.
- **Auth** — `src/lib/auth.ts` — NextAuth Credentials provider with bcrypt
  hashing; `src/middleware.ts` guards protected route segments; admin-only
  routes check role in both middleware and layout (defence in depth).

---

## Setup

### Prerequisites

- Node.js ≥ 20.9
- pnpm ≥ 9 (`npm i -g pnpm`)

### Install, migrate, seed, run

```bash
# 1. Install dependencies
pnpm install

# 2. Environment variables (copy template)
cp .env.example .env
# then edit NEXTAUTH_SECRET to a fresh value, e.g.
#   openssl rand -base64 32

# 3. Database — runs migrations and regenerates the Prisma client
pnpm db:migrate

# 4. Seed 20 schemes + 1 admin + 2 demo students
pnpm db:seed

# 5. Start the dev server
pnpm dev
# → http://localhost:3000
```

### Default credentials

All seeded by `prisma/seed.ts`:

| Role    | Email                | Password    | Notes                                    |
| ------- | -------------------- | ----------- | ---------------------------------------- |
| ADMIN   | `admin@edpath.in`    | `admin123`  | Full access to `/admin` scheme CRUD.     |
| STUDENT | `priya@edpath.in`    | `student123`| Maharashtra · OBC · Class 12 · Science.  |
| STUDENT | `arjun@edpath.in`    | `student123`| Bihar · SC · UG Engineering.             |

> **Security note:** these are demo credentials for a minor project. Rotate
> the secret, remove the admin user, and enforce stronger password policy
> before any production deployment.

### Useful scripts

```bash
pnpm dev           # dev server
pnpm build         # production build
pnpm start         # run the built app
pnpm db:studio     # browse the DB in Prisma Studio
pnpm db:migrate    # create/apply a new migration
pnpm db:seed       # re-seed the DB
pnpm lint          # eslint
```

### Deploying with Postgres

Swap the datasource in `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Set `DATABASE_URL` to your Postgres connection string, then
`pnpm prisma migrate deploy` on the target environment. No application-code
changes are required.

---

## Project structure

```
edpath/
├── prisma/
│   ├── schema.prisma              # Data model
│   ├── seed.ts                    # 20 schemes + 3 demo users
│   └── migrations/                # Versioned SQL migrations
├── src/
│   ├── app/
│   │   ├── (auth)/                # signin · signup
│   │   ├── (marketing)/           # /, /about, /schemes, /schemes/[slug], /impact
│   │   ├── (app)/                 # protected: /dashboard, /profile, /onboarding, …
│   │   ├── admin/                 # ADMIN-only panel
│   │   ├── api/                   # Route handlers (REST-style)
│   │   ├── layout.tsx             # Root layout (fonts, providers)
│   │   ├── globals.css            # Tailwind theme tokens
│   │   ├── not-found.tsx          # 404
│   │   └── error.tsx              # Global error boundary
│   ├── components/
│   │   ├── ui/                    # Hand-built shadcn primitives
│   │   ├── nav/                   # Navbar, footer, theme toggle
│   │   ├── schemes/               # Scheme card, filters, actions, board
│   │   ├── profile/               # Profile ring (SVG)
│   │   ├── impact/                # Impact calculator
│   │   ├── charts/                # Recharts wrappers
│   │   └── admin/                 # Admin scheme-form dialog, row
│   ├── lib/
│   │   ├── auth.ts                # NextAuth config
│   │   ├── db.ts                  # Prisma singleton
│   │   ├── matching.ts            # Weighted match algorithm
│   │   ├── impact.ts              # 30-year earnings projection
│   │   ├── schemas.ts             # Shared Zod schemas
│   │   ├── constants.ts           # States, religions, streams
│   │   └── utils.ts               # cn, formatINR, formatDate
│   ├── middleware.ts              # Auth gate for protected routes
│   └── types/
│       └── next-auth.d.ts         # Session/JWT augmentation
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Features, by module

1. **Authentication** — NextAuth Credentials provider, JWT sessions, bcrypt,
   role-based middleware. Sign-up and sign-in pages with field-level Zod
   validation.
2. **Student profile** — Multi-step onboarding (`/onboarding`) with four
   sections: personal, social, academic, financial. Completeness % shown on
   the dashboard as an SVG ring.
3. **Matching engine** — Weighted scoring against scheme eligibility; returns
   only schemes ≥ 60% match, sorted descending. Per-criterion breakdown
   rendered on each scheme detail page as a checklist.
4. **Scheme browser** — Searchable, filterable (`/schemes`) with type /
   provider / category / state / level. Cards show benefit amount, deadline
   countdown, and (for signed-in students) match %.
5. **Scheme detail** — Tabbed view (`/schemes/[slug]`): Overview · Eligibility
   · Benefits · Documents · How to Apply. Sidebar has quick eligibility
   check, bookmark button, application-status control, and related schemes.
6. **Income impact calculator** — `/impact` — interactive 30-year earnings
   projection at current vs. target education level, Recharts line chart,
   insight card in ₹ lakhs.
7. **Dashboard** — `/dashboard` — greeting, profile ring, 4 stat cards, top 3
   matches, mini impact preview, quick actions.
8. **Bookmarks & applications** — `/bookmarks` list; `/applications` as a
   kanban (Planning / In Progress / Submitted / Approved / Rejected) with
   per-card status dropdown to move between columns.
9. **About** — `/about` — theme essay, SDG 4 alignment, 2 Recharts
   visualisations: literacy vs GDP scatter, returns-to-education bar chart.
10. **Admin** — `/admin` (role-gated) — stats dashboard plus full scheme CRUD
    at `/admin/schemes` (create, edit, toggle active, delete via dialog).

### Non-functional

- Fully responsive (mobile-first, tested at 360px width).
- Light/dark mode toggle in the navbar (next-themes, system detection).
- Skeleton loading states for data-heavy routes.
- Empty states with helpful CTAs.
- Global error boundary and per-route `not-found.tsx`.
- TypeScript strict mode, no `any` types in app code.
- Accessible: semantic HTML, proper labels, focus rings, keyboard nav.
- SEO-friendly metadata on public pages.

---

## Data sources and citations

- **Starting monthly wages** by education level — approximations from PLFS
  2022–23 (MoSPI) and state-level labour bureau data.
- **Returns-to-education rates** — Mincer equation literature,
  Psacharopoulos & Patrinos (2018), _Returns to Investment in Education: A
  Decennial Review of the Global Literature_, World Bank.
- **Scheme details** — National Scholarship Portal (scholarships.gov.in),
  UGC, AICTE, DST, Ministry of Minority Affairs, state DBT portals. Values
  are indicative; authoritative eligibility is on each scheme's official portal.
- **Literacy / GDP scatter** — World Bank EdStats & UNESCO Institute for
  Statistics, approximate cross-section.

_Numbers shift year-to-year; EdPath uses plausible 2024–25 approximations
for demonstration and is not an authoritative eligibility determination._

---

## Future scope

- **LLM tutor** — Claude-powered Q&A per scheme ("Am I eligible if my income
  just changed?").
- **Mobile app** — React Native port using the same Prisma schema via a
  REST/tRPC layer.
- **Regional-language support** — i18n layer for Hindi, Tamil, Bengali, etc.
- **ML-based recommender** — collaborative filtering on applications
  ("students with your profile also applied to…").
- **Deadline notifications** — email/SMS reminders via cron + a queue.
- **Document verification** — auto-check whether the student has uploaded the
  required documents per scheme.
- **Impact dashboard for policymakers** — aggregated view of aid uptake by
  state/category to surface gaps.

---

## References

- Periodic Labour Force Survey (PLFS) 2022–23, MoSPI, Government of India
- Mincer, J. (1974). _Schooling, Experience, and Earnings._ NBER
- National Scholarship Portal, UGC, AICTE, DST (official portals)
- World Bank EdStats & UNESCO Institute for Statistics
- Psacharopoulos & Patrinos (2018). _Returns to Investment in Education_

---

## License

MIT. You are free to use, modify, and redistribute with attribution.
