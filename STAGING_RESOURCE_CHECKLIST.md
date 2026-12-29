# Mano AI — Cloudflare Staging Resource Checklist

Status: preparation only — no Cloudflare resources have been created and no Worker has been deployed.

This checklist is based on the imported upstream Wrangler configurations. Create staging resources only; do not reuse production resources or credentials.

## Staging services

| Service | Worker name | Purpose |
| --- | --- | --- |
| Portal | `mano-ai-portal-staging` | Developer portal and auth UI |
| Gateway | `mano-ai-gateway-staging` | OpenAI/Anthropic-compatible API, provider routing and quota coordination |
| Verifier | `mano-ai-verifier-staging` | Receipt verification and transparency services |

Use Cloudflare service bindings for portal → gateway/verifier and gateway → verifier. These are separate Workers; do not point staging bindings at production services.

## Required staging bindings

- **D1 database:** one dedicated staging receipt/transparency database. Record its database ID and bind it as `RECEIPTS_D1` to the services that require it.
- **Workers KV:** one dedicated staging namespace for `GATEWAY_KV`. Record its namespace ID. Never share the production namespace.
- **Durable Objects:** gateway quota coordinator class `QuotaCoordinatorDO`, using SQLite storage and the required migration tag. Confirm the class/migration against the imported source before first deployment.
- **Hyperdrive:** one staging Hyperdrive configuration connected to a dedicated staging Postgres database (upstream labels this `NEON_HD`). This requires a reachable Postgres database and credentials; do not create a production connection for staging.
- **Analytics Engine:** staging usage dataset `mano_ai_usage_staging`, bound as `USAGE_AE` to the gateway.
- **Turnstile:** staging site key for the portal and the matching secret stored as a Cloudflare secret; never commit the secret.
- **Service bindings:** portal to the two staging services; gateway to the staging verifier.

## Secrets and identity — generate separately for staging

- New Better Auth secret and correct Mano AI staging auth/app URLs.
- New Ed25519 signing key pair and unique Mano AI staging key ID/origin. Never reuse upstream Wireseal keys or production keys.
- OAuth client secrets only for providers actually enabled.
- Email delivery API key only if email verification/reset is enabled.
- Turnstile secret key.
- Database credentials stored only in Cloudflare/Hyperdrive configuration.
- Provider credentials only if a server-managed provider is intentionally enabled; BYOK credentials must follow the upstream vault/encryption design.

## Mano AI values still needed before deployment

- Final staging portal URL and gateway API URL (workers.dev URLs are acceptable for initial smoke tests).
- Confirmed Mano AI public domain, if a custom domain will be used.
- Cloudflare resource IDs for D1, KV, Hyperdrive and Analytics Engine dataset.
- Confirmation that the selected Postgres provider/database is available for staging.
- Secret values provisioned through Cloudflare dashboard, not Git.

## Free-plan constraints to respect

Cloudflare currently lists Free-plan allowances for Workers, D1, KV, Hyperdrive and SQLite-backed Durable Objects, but they have daily/request/CPU/storage limits. Keep staging traffic low, use SQLite-backed DOs, and do not enable optional R2 or paid-only capabilities without explicit approval. Check the live Cloudflare dashboard before provisioning because account eligibility and limits can vary.

## Deployment gate

Do not deploy until:
1. All IDs and bindings are real and validated.
2. No `REPLACE_WITH_*` or zero-filled placeholder IDs remain in the staging configs.
3. All Wireseal product domains, origin strings, service names, callback URLs, and key IDs have been replaced with Mano AI staging values.
4. Secrets are stored outside Git.
5. CI checks remain green.
6. A staging-only deployment plan and rollback plan are reviewed.

Production `mano-ai` Worker remains untouched.

## Verified staging configuration state

The migration branch now uses these staging Worker names:
- `mano-ai-portal-staging`
- `mano-ai-gateway-staging`
- `mano-ai-verifier-staging`

Staging-only identity values use Mano AI naming and the repository URL `https://github.com/musclank/Mano-ai`. Production environment blocks were not renamed or repointed by these staging changes.

The real resource IDs and account-specific portal/gateway URLs remain explicit placeholders. A static CI guard (`pnpm check:mano-staging`) checks that staging names, service bindings, placeholders, and 10 ms CPU caps stay consistent. This guard does not create resources or authorize deployment.

## Important Workers Free runtime caveat

Workers Free has a 10 ms CPU limit per Worker invocation. Static asset responses are free/unlimited, but dynamic portal requests still execute Worker code and can exceed 10 ms. Next.js server-side rendering/auth flows must be measured in staging; if they exceed the Free limit, the portal may require optimization or Workers Paid. Do not raise the configured staging CPU cap above 10 ms while using Workers Free.

Current published Free allowances include 100,000 Worker requests/day, KV 100,000 reads/day and 1,000 writes/deletes/list operations/day, D1 5 million rows read/day and 100,000 rows written/day, and Hyperdrive 100,000 database queries/day. SQLite-backed Durable Objects are supported on Free with daily limits; only SQLite-backed Durable Objects are available on Free. Re-check the Cloudflare dashboard before testing because quotas reset daily and account usage is shared.

## Account-specific staging URLs

The existing Mano AI production Worker URL establishes the Cloudflare workers.dev account subdomain as `papahjahat9999`. The prepared staging endpoints are therefore:

- Portal: `https://mano-ai-portal-staging.papahjahat9999.workers.dev`
- Gateway: `https://mano-ai-gateway-staging.papahjahat9999.workers.dev`
- Verifier: `https://mano-ai-verifier-staging.papahjahat9999.workers.dev`

The portal auth URL and public API base URL are already set to the portal and gateway staging URLs. Confirm each Worker hostname is available in the Cloudflare account before first deploy.
