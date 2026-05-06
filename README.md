# Aimfox

LinkedIn outreach automation platform — multi-user, multi-account, with per-account proxy isolation. **Phase 1** ships authentication, LinkedIn account management, and proxy management. Browser automation (Playwright), prospects, campaigns, and the unified inbox arrive in later phases.

---

## Tech stack

- Next.js 14 (App Router) + TypeScript
- PostgreSQL 16 + Prisma
- Redis 7 (reserved for Phase 2 BullMQ workers)
- NextAuth (credentials) + bcrypt
- AES-256-GCM at-rest encryption for LinkedIn passwords and proxy passwords
- Tailwind CSS + shadcn/ui (Radix primitives)
- TanStack Query, React Hook Form, Zod

## Local setup

### Prerequisites

- **Docker** running (Docker Desktop or OrbStack)
- **Node.js 20+** (`node --version` should print `v20.x`)
- **Git**

### First-time setup

```bash
# Clone and check out the feature branch
git clone https://github.com/gerald-pena-lb/aimfox.git
cd aimfox
git checkout claude/multi-account-proxy-platform-YNAJc

# Create your local env file
cp .env.example .env

# Generate the two secrets that .env.example mentions
echo "NEXTAUTH_SECRET=$(openssl rand -base64 32)" >> .env.local-secrets
echo "ENCRYPTION_KEY=$(openssl rand -hex 32)" >> .env.local-secrets
# Then copy those two values into .env (replacing the placeholders).
```

> **Heads-up:** `ENCRYPTION_KEY` must be exactly 64 hex characters. If you ever rotate it, every encrypted column (LinkedIn passwords, proxy passwords, session data) becomes unreadable.

### Start dependencies

```bash
docker compose up -d        # starts Postgres + Redis in the background
npm install                  # installs dependencies and runs prisma generate
npx prisma migrate dev --name init   # creates the database tables
npm run dev                  # starts Next.js on http://localhost:3000
```

Open http://localhost:3000, click **Create account**, and sign in.

### Stopping things

```bash
# Stop the dev server: Ctrl+C
docker compose down          # stops Postgres + Redis (data persists in volumes)
docker compose down -v       # nuke containers AND data (fresh start)
```

## What's in Phase 1

| Page | What it does |
| --- | --- |
| `/register`, `/login` | Create a platform user, sign in with email + password |
| `/dashboard` | Overview with counts of accounts and proxies |
| `/dashboard/proxies` | Add / edit / delete proxies (HTTP, HTTPS, SOCKS5) |
| `/dashboard/accounts` | Add / edit / delete LinkedIn accounts and assign a proxy to each |

LinkedIn passwords and proxy passwords are encrypted with AES-256-GCM before they hit the database. Each user can only see their own accounts and proxies.

## What's NOT in Phase 1

- Actual LinkedIn login (Playwright + persistent sessions) — Phase 2
- CSV upload / prospects — Phase 3
- Campaigns and sequence editor — Phase 4
- Unified inbox — Phase 5

The sidebar shows "Soon" badges for these.

## Project layout

```
src/
├── app/
│   ├── (auth)/          # /login, /register pages (full-bleed layout)
│   ├── api/             # Next.js Route Handlers (REST API)
│   │   ├── auth/[...nextauth]/   # NextAuth handler
│   │   ├── register/             # POST /api/register
│   │   ├── proxies/              # GET /POST /api/proxies, PATCH/DELETE /api/proxies/[id]
│   │   └── accounts/             # GET /POST /api/accounts, PATCH/DELETE /api/accounts/[id]
│   └── dashboard/       # Auth-protected pages
├── components/
│   ├── accounts/        # LinkedIn account UI (table, dialog, view)
│   ├── proxies/         # Proxy UI (table, dialog, view)
│   ├── dashboard/       # Sidebar, header, layout helpers
│   └── ui/              # shadcn/ui primitives (button, input, dialog, ...)
├── lib/
│   ├── auth.ts          # NextAuth config + helpers
│   ├── crypto.ts        # AES-256-GCM encrypt/decrypt
│   ├── env.ts           # Zod-validated env loader
│   ├── prisma.ts        # Prisma client singleton
│   ├── validations.ts   # Zod schemas shared by forms + API
│   └── api.ts           # API error-response helper
├── middleware.ts        # Protects /dashboard/*
└── types/next-auth.d.ts # Augments NextAuth Session.user with id

prisma/schema.prisma     # User, LinkedInAccount, Proxy
docker-compose.yml       # Postgres + Redis containers for local dev
```

## Useful scripts

```bash
npm run dev          # next dev (with hot reload)
npm run build        # next build (production)
npm run start        # next start (production)
npm run lint         # next lint
npm run typecheck    # tsc --noEmit
npm run db:migrate   # prisma migrate dev
npm run db:studio    # opens Prisma Studio at http://localhost:5555
```

## Troubleshooting

**`Invalid environment variables: ENCRYPTION_KEY`** — your `.env` is missing or malformed. The key must be exactly 64 hex characters. Regenerate with `openssl rand -hex 32`.

**`Can't reach database server at localhost:5432`** — Postgres isn't running. `docker compose up -d` and try again. Confirm with `docker ps`.

**`PrismaClientInitializationError`** — you haven't run migrations. `npx prisma migrate dev --name init`.

**Port 5432 or 6379 already in use** — you have another Postgres/Redis running locally. Either stop it, or change the port in `docker-compose.yml` and update `DATABASE_URL` / `REDIS_URL` to match.
