# Mano AI — Wireseal Core Migration Plan

**Status:** Migration preparation  
**Target repository:** `musclank/Mano-ai`  
**Upstream reference:** `https://github.com/arshiaxbt/wireseal`  
**Production platform:** Cloudflare

## Product direction

Mano AI will adapt the Wireseal open-source architecture and core capabilities while keeping Mano AI's product identity, name, logo, domain, and visual design. This is a technical adaptation, not a claim that Mano AI is the original Wireseal project.

## Upstream architecture to evaluate and migrate

- `apps/web`: Next.js developer portal, authentication, scoped API keys, BYOK management, browser chat, model catalogue, docs and receipt verification UI.
- `apps/gateway`: Cloudflare Workers inference gateway, OpenAI-compatible and Anthropic-compatible APIs, provider routing, failover, request modifiers and signed receipts.
- `apps/verifier`: Cloudflare Workers receipt verification, health probing and transparency-log services.
- `packages/db`: Drizzle schemas and database adapters.
- `packages/shared`: model/provider catalog, validation schemas, crypto and shared protocol code.
- SDKs and CLIs: assess and retain the relevant Apache-2.0 packages with their notices.

## Cloudflare production topology

The current `mano-ai` Worker is the existing portal deployment. The complete architecture is expected to use distinct Cloudflare Worker services for the portal, gateway and verifier, each with its own routes, bindings, secrets and deployment configuration. Do not assume that deploying one Worker deploys all services.

Potential supporting services (to be confirmed against the selected upstream revision and current Cloudflare compatibility):
- Cloudflare D1 for receipt/transparency data where appropriate.
- Cloudflare R2 for supported object/log storage.
- Neon Postgres for application/account data if required by the upstream design.
- Cloudflare Turnstile for bot protection.

## Migration sequence

1. Pin and audit the upstream commit, full workspace tree, local agent instructions, deployment configs, environment variables and licensing boundaries.
2. Import the upstream monorepo into this repository while preserving upstream copyright notices, SPDX headers, NOTICE and license texts.
3. Rebrand only product-facing assets, copy, package/service identifiers and public URLs. Do not remove required attribution or legal notices.
4. Adapt the web, gateway and verifier deployment targets to Cloudflare Workers independently. Keep secrets out of source control.
5. Configure database, D1/R2 bindings, auth providers, Turnstile and cryptographic secrets using Cloudflare dashboard secrets and bindings.
6. Run the upstream OSS-boundary check, typecheck, tests and production builds; fix Cloudflare-specific incompatibilities.
7. Deploy staging Workers first, smoke-test APIs and portal, then promote production. Keep the currently deployed `mano-ai` Worker available until the replacement portal is verified.

## Licensing and compliance

The upstream repository declares AGPL-3.0-only for the application/server work and Apache-2.0 for specifically identified SDK/CLI/shared packages. Preserve the exact upstream license and attribution files and per-file SPDX notices. For modified AGPL-covered services made available over a network, provide users access to the Corresponding Source of the running modified version as required by AGPL-3.0 section 13. Do not relabel upstream AGPL code as proprietary or Apache-2.0.

This file is a migration plan only. It does not claim that upstream code has already been imported, that integrations are configured, or that the resulting system has passed builds or tests.
