# Mano AI

Mano AI is a Next.js App Router application deployed to Cloudflare Workers with the OpenNext Cloudflare adapter.

## Stack

- Next.js 15 + TypeScript
- Tailwind CSS 4
- Framer Motion
- Lucide React
- Cloudflare Workers + OpenNext

## Current production scope

The site currently includes the landing page, illustrative model catalogue, developer portal, quickstart and API reference documentation, system status page, security posture page, and two public read-only API endpoints.

**Important:** model entries and performance figures in `lib/models.ts` are illustrative sample data. User authentication, secure API-key management, live provider/model discovery, model inference, provider routing/failover, usage metering, and billing/receipt verification are not implemented. Do not treat sample catalogue data as live availability or pricing.

## Public API

- `GET /api/health` — application health and implemented capability flags.
- `GET /api/v1/models` — read-only JSON representation of the display catalogue. Every entry is marked `catalogue-only`; the response identifies its source as `illustrative`.

These endpoints do not provide model inference and do not require credentials. The catalogue endpoint is not a list of verified upstream provider model IDs.

## Site routes

- `/models` — illustrative model catalogue.
- `/developers` — developer portal.
- `/docs` — quickstart.
- `/docs/api` — public API reference.
- `/status` — live application health check and capability flags.
- `/security` — current security posture and limitations.
- `/keys` — API key readiness; key creation is not enabled.

## Cloudflare production deployment

The production Worker is named `mano-ai`. Cloudflare Workers Builds is connected directly to the GitHub repository.

Build configuration:

- Production branch: `main`
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Root directory: `/`

Push changes to `main` to trigger the configured Cloudflare production build. This deployment path does not require GitHub Actions Cloudflare secrets.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Cloudflare commands

- `npm run cf:build` — build the OpenNext Worker bundle.
- `npm run cf:preview` — build and run a local Cloudflare preview.
- `npm run cf:deploy` — build and deploy the Worker (requires an authenticated Wrangler session).

## Security and implementation principles

- Keep production deployment Cloudflare-compatible.
- Prefer the existing free-tier setup and avoid adding paid infrastructure without approval.
- Never commit provider API keys, signing keys, or other secrets.
- Do not accept secrets through public preview pages or unauthenticated endpoints.
- Before enabling accounts or API keys, configure persistent storage, server-side secret handling, session protection, rate limits, and key revocation/audit controls.
- Implement live provider integrations only after secure credential storage and provider access are configured.


## Cloudflare D1 database (prepared, not yet connected)

The identity and API-key schema is in `migrations/0001_identity_and_api_keys.sql`.
It is deliberately not active in production until a D1 database is created and bound.

To connect it later:

1. Create a D1 database in the Cloudflare dashboard (or Wrangler).
2. Add a D1 binding named `MANO_DB` to `wrangler.jsonc`, using the real database ID from your Cloudflare account.
3. Apply the migration with Wrangler against that database.
4. Deploy and verify the binding before enabling any authentication or API-key routes.

Example binding shape (replace the placeholder with the actual database ID; do not commit a placeholder as a production value):

```jsonc
{
  "d1_databases": [
    {
      "binding": "MANO_DB",
      "database_name": "mano-ai",
      "database_id": "YOUR_REAL_D1_DATABASE_ID",
      "migrations_dir": "migrations"
    }
  ]
}
```

The server-side helper in `lib/cloudflare-db.ts` fails closed when the binding is absent. No login, session, or API-key endpoint is enabled by this preparation alone.
