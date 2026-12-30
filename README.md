# Mano AI

Mano AI is a Next.js App Router application deployed to Cloudflare Workers with the OpenNext Cloudflare adapter.

## Stack

- Next.js 15 + TypeScript
- Tailwind CSS 4
- Framer Motion
- Lucide React
- Cloudflare Workers + OpenNext
- Cloudflare D1 for persistent identity data

## Current production scope

The site includes the landing page, illustrative model catalogue, developer portal, quickstart and API reference documentation, system status page, security posture page, account authentication, API key management, and API endpoints for key verification and Workers AI inference.

**Important:** model entries and performance figures in `lib/models.ts` are illustrative sample data. Account registration and password login are implemented in the application, backed by Cloudflare D1. Email verification is not configured. Authenticated API-key creation, listing, one-time secret display, and revocation are implemented. The Cloudflare Workers AI chat endpoint is implemented in the repository; live production availability remains pending a successful Cloudflare deployment and smoke test. External provider routing/failover, usage metering, and billing/receipt verification are not implemented. Do not treat sample catalogue data as live availability or pricing.

## Public API

- `GET /api/health` — application health and implemented capability flags.
- `GET /api/v1/models` — read-only JSON representation of the display catalogue. Every entry is marked `catalogue-only`; the response identifies its source as `illustrative`.
- `GET /api/v1/me` — verifies a bearer API key and returns its associated account and key metadata.
- `POST /api/v1/chat/completions` — API-key authenticated text inference through Cloudflare Workers AI (`@cf/zai-org/glm-4.7-flash`), limited to 30 requests per key per minute and 1,024 output tokens.

The catalogue endpoint is public and does not require credentials. The account verification and chat completion endpoints require a Mano AI bearer API key. The catalogue endpoint is not a list of verified upstream provider model IDs.

## Site routes

- `/models` — illustrative model catalogue.
- `/developers` — developer portal.
- `/docs` — quickstart.
- `/docs/api` — public API reference.
- `/status` — live application health check and capability flags.
- `/security` — current security posture and limitations.
- `/register` — create an account.
- `/login` — sign in with an account.
- `/account` — view the signed-in account and end the session.
- `/keys` — authenticated API key creation, listing, one-time secret display, and revocation.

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
- Keep API key secrets server-side after their one-time display; only SHA-256 hashes are stored. Inference requests require an active API key and are rate-limited.
- Implement live provider integrations only after secure credential storage and provider access are configured.

## Cloudflare D1 database

A D1 database named `mano-ai` has been created in Cloudflare and is configured in `wrangler.jsonc` with binding `MANO_DB`. The database ID is stored in the Worker configuration; do not expose or replace it with a placeholder.

The identity schema is in `migrations/0001_identity_and_api_keys.sql`. Authentication rate-limit storage is in `migrations/0002_auth_rate_limits.sql`. Both migrations must be applied to the remote database before registration and login can work:

```bash
npx wrangler d1 migrations apply mano-ai --remote
```

After applying both migrations, deploy and verify the Worker binding. The registration and login endpoints fail closed when D1 or the persistent rate-limit table is unavailable. Passwords are hashed server-side with scrypt (legacy PBKDF2 hashes remain verifiable); opaque session tokens are stored only as SHA-256 hashes and sent in HttpOnly, Secure, SameSite=Lax cookies. Registration and login POST requests require a same-origin Origin header and are rate-limited using D1. Email verification is not configured, so accounts are currently created without an email verification step. API keys can be created, listed, revoked, and verified with `GET /api/v1/me`. They authenticate the chat completion endpoint. The endpoint uses the Cloudflare Workers AI binding `AI`; streaming, external provider routing, and usage metering remain disabled. The `AI` binding is declared in `wrangler.jsonc`. Live inference availability must be verified after the Cloudflare deployment.
