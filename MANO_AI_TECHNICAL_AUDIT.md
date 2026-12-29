# Mano AI — Imported Source Technical Audit

Audit date: 2026-12-29
Target branch: feat/wireseal-core-migration
Imported upstream pin: 0bb8ea6c3b9f299930468ca788c3cc46dc429d6c
Scope: static inspection of imported source and current Mano AI main-branch deployment configuration. No code has been executed, no Cloudflare resources have been created, and no deployment has been performed.

## 1. Import integrity

The imported source exists under `upstream/wireseal/`, separate from the current Mano AI application. The root upstream manifest identifies a pnpm 12.26.0 + Turborepo monorepo with workspaces `apps/*` and `packages/*`. The import marker records the pinned upstream commit above.

Observed application workspaces:
- `apps/web`: Next.js portal, currently declares Next.js ^16.0.0 and OpenNext Cloudflare deployment scripts.
- `apps/gateway`: Hono Cloudflare Worker for API routing.
- `apps/verifier`: Cloudflare Worker with scheduled verifier/compaction tasks.
- `packages/db`: Drizzle database package for D1/Neon data access.

Observed reusable packages include shared primitives, TypeScript SDK, AI SDK provider, CLI, Python SDK, and verifier CLI.

## 2. Important incompatibilities with the current Mano AI app

Current Mano AI main branch is a separate Next.js app with:
- package name `mano-ai`
- Next.js 15.1.6
- React 19
- OpenNext Cloudflare build/deploy scripts
- Worker name `mano-ai`
- `wrangler.jsonc` currently uses a single Worker entrypoint `.open-next/worker.js` and no D1/KV/DO/Hyperdrive/service bindings.

Imported upstream is a pnpm/Turborepo monorepo and expects a multi-Worker topology. Its web app requires Next.js 16 and workspace packages. It must not be copied over the current root package or deployed using the existing single-Worker workflow without deliberate integration.

## 3. Infrastructure placeholders — BLOCK DEPLOYMENT

The imported Wrangler configs contain example values such as:
- `REPLACE_WITH_STAGING_KV_ID`
- `REPLACE_WITH_STAGING_D1_ID`
- `REPLACE_WITH_STAGING_HYPERDRIVE_ID`
- zero-filled D1/KV/Hyperdrive IDs in gateway/verifier configs
- example `.workers.dev` URLs and upstream Wireseal domains/identities.

These are not valid Mano AI infrastructure settings. They must be replaced with separately provisioned staging resources and Mano AI-specific origins, signing keys, service names, and environment variables. Never deploy the imported Wrangler configs as-is.

## 4. Identity and security requirements

Before any runnable staging deployment:
1. Replace Wireseal public branding, domains, package scopes, callback URLs, and default origin with Mano AI identity where appropriate.
2. Keep required upstream copyright, NOTICE, SPDX, and license notices.
3. Generate a new Mano AI Ed25519 key pair; never reuse upstream production keys.
4. Use a distinct Mano AI receipt/transparency origin and key ID.
5. Keep credentials in Cloudflare secrets/GitHub Actions secrets; never commit secrets.
6. Audit OAuth redirect URIs, cookie/auth domains, CORS, provider allowlists, SSRF protections, rate limits, and data-retention defaults.
7. Verify the exact behavior of :zdr/:redact and do not claim upstream provider guarantees as Mano AI guarantees without independent verification.

## 5. Licensing

Upstream NOTICE identifies the web portal, gateway, verifier, database package, root tooling and infrastructure as AGPL-3.0-only. Several client libraries/SDKs and verifier CLI components are Apache-2.0. Preserve each package's actual LICENSE, NOTICE, and SPDX headers. If modified AGPL server components are operated over a network, comply with AGPL-3.0 section 13 source-availability obligations. Trademark permission is not granted by the code licenses; Mano AI must use its own branding and service identity.

This is an engineering summary, not legal advice.

## 6. Recommended integration sequence

Phase A — isolated source workspace:
- Keep upstream snapshot immutable under `upstream/wireseal/`.
- Create a separate staging workspace/branch for the Mano AI monorepo integration.
- Do not merge into main or trigger production deploy.

Phase B — build reproducibility:
- Confirm pnpm 12.26.0 and Node version compatibility.
- Install from the upstream lockfile.
- Run upstream OSS-boundary check, typecheck, tests and builds in CI.
- Record all failures before adapting code.

Phase C — identity and Cloudflare staging:
- Create separate Worker names for portal, gateway, and verifier (staging only).
- Provision only the bindings actually required by source code.
- Use separate staging D1/KV/DO/Hyperdrive resources and new staging signing keys.
- Replace every placeholder ID, domain, callback, service binding, and origin.
- Keep production resources and credentials out of staging.

Phase D — controlled integration:
- First integrate the gateway and database contract; validate health/readiness and API behavior.
- Then integrate portal authentication, account data, API-key lifecycle, BYOK vault, usage metering, and receipt verification.
- Add provider adapters and failover only after security and quota tests pass.
- Keep the existing Mano AI frontend/Worker available as rollback until staging acceptance.

Phase E — production gate:
- Require successful automated tests, staging smoke tests, security review, data migration plan, rollback plan, and explicit user approval before any production deployment.

## 7. Current decision

**NO-GO for deployment or merge.** The source import is successful, but upstream configuration is not production-ready for Mano AI. The next safe task is to establish a separate CI-only staging workspace and run dependency installation, static checks, tests, and builds without deploying Workers.


## 8. CI validation result — 2026-12-30

The isolated upstream workspace validation workflow completed successfully after correcting the pnpm setup order. GitHub Actions run #4 (`52566723328`) completed with conclusion `success`. The following steps all passed: pnpm setup, Node setup, frozen-lockfile dependency installation, OSS-boundary check, typecheck, tests, and workspace build.

This validates the imported upstream workspace against its CI checks; it does not validate Cloudflare bindings, secrets, staging runtime behavior, or production readiness. The deployment decision remains **NO-GO** until the staging resources and identity configuration are prepared and smoke-tested.


## 9. Mano AI staging identity preparation — 2026-12-30

The staging-only Wrangler environments now use Mano AI Worker names:
- `mano-ai-portal-staging`
- `mano-ai-gateway-staging`
- `mano-ai-verifier-staging`

Staging service bindings, D1 database names, Analytics Engine dataset name, transparency origin, and staging key ID have Mano AI values. Account-specific portal/gateway URLs, Turnstile site key, D1/KV/Hyperdrive IDs remain explicit placeholders. Production blocks remain unchanged.

A static guard was added at `scripts/check-mano-staging-config.mjs` and exposed as `pnpm check:mano-staging`. The CI workflow now runs this check after the OSS boundary check. It validates staging identity, bindings, placeholders, and Free-plan CPU limits. It does not create Cloudflare resources or deploy services.

**Workers Free risk:** staging configs cap each Worker at 10 ms CPU. Static assets may be served without Worker CPU, but dynamic Next.js portal/auth requests can exceed the Free cap. Runtime profiling is required; if the portal exceeds 10 ms, optimize it or consider Workers Paid before launch. The upstream architecture's original 500–1000 ms CPU caps reflect a Paid-plan assumption.

**Current state:** CI run for the new staging guard is in progress at the time of this audit update. No Cloudflare staging resources have been provisioned, no secrets have been entered, and no staging or production Worker has been deployed.
