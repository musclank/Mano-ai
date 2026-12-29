# Mano AI — Wireseal Upstream Audit

**Audit date:** 2026-12-29  
**Upstream:** https://github.com/arshiaxbt/wireseal  
**Pinned upstream commit:** `0bb8ea6c3b9f299930468ca788c3cc46dc429d6c`  
**Upstream tree:** `202e0d10eb5e8286586c6cf670297d0ab13eff93`  
**Branch:** `feat/wireseal-core-migration`

This is an audit and migration checkpoint, not an upstream source import. No production Worker, main-branch code, credentials, or Cloudflare resources were changed by this commit.

## Findings

- Upstream is a pnpm 12.26.0 + Turborepo monorepo (1,132 tree entries at the pinned commit).
- Workspaces are `apps/*` and `packages/*`; root scripts include build, typecheck, test, lint, OSS boundary checks, and per-workspace staging/production deploys.
- The three deployable services are `apps/web`, `apps/gateway`, and `apps/verifier`.
- `apps/web` is Next.js 16 using `@opennextjs/cloudflare`; `apps/gateway` is a Hono Cloudflare Worker; `apps/verifier` is a Cloudflare Worker with a 15-minute cron.
- Infrastructure is not just three Workers: upstream configs declare D1, KV, Durable Objects, Hyperdrive, Analytics Engine, and service bindings. Actual resource IDs in upstream configs are placeholders and must never be copied into Mano AI production.
- Gateway and verifier are AGPL-3.0-only; database package is AGPL-3.0-only. Shared, SDK, AI SDK provider, CLI, verify CLI, and Python SDK are Apache-2.0 per upstream NOTICE and package metadata. Preserve per-package LICENSE/NOTICE and SPDX headers; do not collapse the repository into one license.
- Upstream trademark policy requires distinct project/service names, removal of Wireseal logos/branding, and unique transparency-log origin and signing keys. Mano AI must not emit receipts under Wireseal's origin or reuse Wireseal production signing keys.

## Mano AI deployment mapping

| Upstream workspace | Mano AI target | Notes |
| --- | --- | --- |
| `apps/web` | Mano AI Portal Worker | Rebrand site metadata, auth URLs, API base URL, OAuth callbacks, assets and docs. |
| `apps/gateway` | Mano AI Gateway Worker | Separate Worker; independent D1/KV/DO/Hyperdrive/Analytics bindings and secrets. |
| `apps/verifier` | Mano AI Verifier Worker | Separate Worker; own D1/KV/Hyperdrive bindings and cron. |
| `packages/*` | Shared monorepo workspaces | Preserve upstream licenses and dependency boundaries. |

## Mandatory migration gates

1. Import the complete upstream source at the pinned commit into this branch, retaining history/attribution and every license/NOTICE/SPDX file.
2. Review all upstream workspace guides and deployment scripts before modifying service configuration.
3. Rename service names, package scopes, domains, OAuth callback URLs, receipt origin, key IDs, signing keys, and user-facing branding to Mano AI. Generate new signing keys; never reuse upstream secrets.
4. Provision Mano-owned Cloudflare D1, KV, Durable Objects, Hyperdrive, Analytics Engine and service bindings. Replace every placeholder ID. Keep secrets out of git.
5. Audit free-plan limits and resource availability before enabling optional services; do not assume a free account can provision every upstream integration unchanged.
6. Run `pnpm install`, `pnpm check:oss`, `pnpm typecheck`, `pnpm test`, and `pnpm build`; then run service-level smoke tests in staging.
7. Keep the existing `mano-ai` production Worker untouched until the portal, gateway, verifier, data migrations, auth, model routing, and receipt verification pass staging checks.

## Import limitation in this execution

The connected GitHub actions available here can read repository trees/files and create files/commits in Mano AI, but do not expose a repository-fork/import or archive-upload operation. A recursive API tree listing is not itself a source import. Therefore this checkpoint deliberately records the exact upstream revision and integration requirements rather than falsely claiming that 1,132 source entries were copied. The next mechanical step is a GitHub fork/import (or archive-based import) of the pinned upstream into this branch/repository, followed by the Mano AI rebrand and Cloudflare adaptation.

## Key upstream files inspected

- `AGENTS.md`, `apps/gateway/AGENTS.md`, `apps/verifier/AGENTS.md`, `apps/web/AGENTS.md`
- Root `package.json`, `pnpm-workspace.yaml`
- `apps/gateway/package.json`, `apps/gateway/wrangler.jsonc`
- `apps/verifier/package.json`, `apps/verifier/wrangler.jsonc`
- `apps/web/package.json`, `apps/web/wrangler.jsonc`
- `packages/shared/package.json`, `packages/db/package.json`
- Root `LICENSE`, `NOTICE`, `LICENSE-APACHE-2.0`, and `TRADEMARK.md`
