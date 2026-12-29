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
