# Mano AI

Mano AI is a Next.js App Router application deployed to Cloudflare Workers with the OpenNext Cloudflare adapter.

## Stack

- Next.js 15 + TypeScript
- Tailwind CSS 4
- Framer Motion
- Lucide React
- Cloudflare Workers + OpenNext

## Current production scope

The production site currently provides the Mano AI landing page and a model-catalogue interface.

**Important:** model entries and performance figures in `lib/models.ts` are illustrative sample data. The following capabilities are not yet implemented: user authentication, secure API-key management, live provider/model discovery, model inference, provider routing/failover, usage metering, and billing/receipt verification. Do not use the sample catalogue figures as live availability or pricing information.

## Cloudflare production deployment

The production Worker is named `mano-ai`. Cloudflare Workers Builds is connected directly to the GitHub repository.

Build configuration:

- Production branch: `main`
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Root directory: `/`

Push changes to `main` to trigger the configured Cloudflare production build. No GitHub Actions Cloudflare secrets are required for this Cloudflare Builds integration.

## Production health endpoint

The Worker exposes a no-secret diagnostic endpoint at:

- `GET /api/health` — confirms the application is responding and reports which capabilities are currently implemented. A healthy response does not imply that inference or provider integrations are enabled.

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

## Implementation principles

- Keep production deployment Cloudflare-compatible.
- Prefer the existing free-tier setup and avoid adding paid infrastructure without approval.
- Never commit provider API keys, signing keys, or other secrets.
- Implement live provider integrations only after their API credentials and secure storage approach are configured.
