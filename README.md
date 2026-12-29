# Mano AI

A Next.js App Router starter for the Mano AI model discovery interface.

## Stack

- Next.js 15 + TypeScript
- Tailwind CSS 4
- Framer Motion
- Lucide React
- next-themes for dark/light mode

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current scope

The homepage and `/models` catalogue UI are implemented as a frontend starter. The model entries in `lib/models.ts` are illustrative sample data, not a live provider catalogue. API key creation, authentication, model inference, provider routing, usage metering, and live model availability still need backend services and verified provider integrations.

## Build

```bash
npm run build
npm start
```


## Deploy to Cloudflare Workers

This project uses the OpenNext Cloudflare adapter. The Worker is configured as
`mano-ai` in `wrangler.jsonc`.

### Required GitHub repository secrets

Add these two secrets in **Settings → Secrets and variables → Actions**:

- `CLOUDFLARE_API_TOKEN`: an API token permitted to deploy Workers.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID that owns the Worker.

After both secrets are added, push to `main` (or run the
**Deploy Mano AI to Cloudflare Workers** workflow manually) to build and deploy.

### Local commands

- `npm run cf:build` — build the OpenNext Worker bundle.
- `npm run cf:preview` — build and run a local Cloudflare preview.
- `npm run cf:deploy` — build and deploy the Worker.
