# AgroCare Neon PostgreSQL setup

## 1. Create the database

1. Create a project in [Neon](https://neon.tech/).
2. Copy the **pooled** connection string from the Neon dashboard.
3. Keep it private. Never add it to Git or a `NEXT_PUBLIC_*` variable.

## 2. Configure local environment

Create `.env.local` in the project root:

```env
DATABASE_URL="postgresql://...neon.tech/...?...sslmode=require"
DATABASE_POOL_MAX="5"
SESSION_SECRET="replace-with-a-unique-random-secret-at-least-32-characters"
OPENAI_API_KEY="..."
OPENAI_MODEL="gpt-4o-mini"
PLANTNET_API_KEY="..."
ANIMAL_DETECT_API_KEY="..."
```

Generate a strong session secret, for example with `openssl rand -base64 48`. Use a different secret for production.

## 3. Apply the database migration

Install dependencies and apply the initial schema:

```bash
npm install
npm run db:migrate
```

The migration creates users, crop field cases, livestock assessments, and yield-advice request tables. It is designed to be safe to re-run.

You can also paste `db/migrations/001_initial_schema.sql` into the Neon SQL Editor.

## 4. Configure Vercel

In Vercel → Project → Settings → Environment Variables, add the same server-side variables:

- `DATABASE_URL`
- `DATABASE_POOL_MAX` (recommended: `5`)
- `SESSION_SECRET`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `PLANTNET_API_KEY`
- `ANIMAL_DETECT_API_KEY`

Redeploy after setting the variables.

## 5. Verify the backend

Open `/api/health`. A successful response includes:

```json
{ "status": "ok", "database": "connected" }
```

The endpoint does not expose the database name, connection string, or credentials.

## Implemented backend

- Neon PostgreSQL connection pool, server-only.
- Versioned SQL migration and migration runner.
- Password hashing with bcrypt and signed, HTTP-only session cookies.
- Server-side registration, login, session restore, and logout. Public sign-up is limited to farmer and livestock-keeper roles; agronomist access must be provisioned by an administrator.
- Role-protected field case submission and agronomist review.
- Persistence of authenticated livestock assessments and yield-advice requests.
- Offline crop cases are queued locally and submitted to Neon when synchronization is requested.

## Important operational notes

- Existing accounts stored only in the old browser localStorage are not imported. Users must register again after the migration is applied.
- AI assessments still require the relevant server-side API keys.
- Livestock image identification is supplementary only; the Animal Detect service does not diagnose disease.
- Do not store database credentials in client code, public environment variables, screenshots, or chat messages.
