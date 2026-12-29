// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripJsoncCommentsAndTrailingCommas } from '../apps/web/scripts/load-public-wrangler-vars.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readConfig = (relativePath) => {
  const raw = fs.readFileSync(path.join(root, relativePath), 'utf8');
  return JSON.parse(stripJsoncCommentsAndTrailingCommas(raw));
};
const fail = (message) => {
  console.error(`[check:mano-staging] FAIL: ${message}`);
  process.exitCode = 1;
};
const expect = (condition, message) => {
  if (!condition) fail(message);
};
const has = (value, fragment) => typeof value === 'string' && value.includes(fragment);

const web = readConfig('apps/web/wrangler.jsonc').env.staging;
const gateway = readConfig('apps/gateway/wrangler.jsonc').env.staging;
const verifier = readConfig('apps/verifier/wrangler.jsonc').env.staging;

expect(web.name === 'mano-ai-portal-staging', 'portal Worker name must be mano-ai-portal-staging');
expect(web.limits?.cpu_ms === 10, 'portal staging CPU cap must remain 10ms on Workers Free');
expect(web.vars?.NEXT_PUBLIC_SITE_NAME === 'Mano AI', 'portal staging site name must be Mano AI');
expect(web.vars?.NEXT_PUBLIC_GITHUB_URL === 'https://github.com/musclank/Mano-ai', 'portal staging repository URL must point to Mano-ai');
expect(web.vars?.BETTER_AUTH_URL === 'https://mano-ai-portal-staging.papahjahat9999.workers.dev', 'portal staging auth URL must remain an explicit placeholder until account URL is known');
expect(web.vars?.NEXT_PUBLIC_API_BASE_URL === 'https://mano-ai-gateway-staging.papahjahat9999.workers.dev', 'portal staging API URL must remain an explicit placeholder until gateway URL is known');
expect(web.kv_namespaces?.[0]?.id === 'REPLACE_WITH_MANO_AI_STAGING_KV_ID', 'portal must use a dedicated staging KV namespace placeholder');
expect(web.d1_databases?.[0]?.database_id === 'REPLACE_WITH_MANO_AI_STAGING_D1_ID', 'portal must use a dedicated staging D1 database placeholder');
expect(web.hyperdrive?.[0]?.id === 'REPLACE_WITH_MANO_AI_STAGING_HYPERDRIVE_ID', 'portal must use a dedicated staging Hyperdrive placeholder');
expect(web.services?.some((binding) => binding.service === 'mano-ai-gateway-staging'), 'portal must bind only to the Mano AI staging gateway');
expect(web.services?.some((binding) => binding.service === 'mano-ai-verifier-staging'), 'portal must bind only to the Mano AI staging verifier');

expect(gateway.name === 'mano-ai-gateway-staging', 'gateway Worker name must be mano-ai-gateway-staging');
expect(gateway.limits?.cpu_ms === 10, 'gateway staging CPU cap must remain 10ms on Workers Free');
expect(gateway.vars?.WIRESEAL_ORIGIN === 'mano-ai-staging/transparency/v1', 'gateway staging transparency origin must use Mano AI identity');
expect(gateway.vars?.WIRESEAL_ED25519_KEY_ID === 'mano-ai-staging-v1', 'gateway staging key ID must use Mano AI identity');
expect(gateway.d1_databases?.[0]?.database_id === 'REPLACE_WITH_MANO_AI_STAGING_D1_ID', 'gateway must use dedicated staging D1');
expect(gateway.kv_namespaces?.[0]?.id === 'REPLACE_WITH_MANO_AI_STAGING_KV_ID', 'gateway must use dedicated staging KV');
expect(gateway.hyperdrive?.[0]?.id === 'REPLACE_WITH_MANO_AI_STAGING_HYPERDRIVE_ID', 'gateway must use dedicated staging Hyperdrive');
expect(gateway.analytics_engine_datasets?.[0]?.dataset === 'mano_ai_usage_staging', 'gateway usage dataset must use Mano AI staging name');
expect(gateway.services?.some((binding) => binding.service === 'mano-ai-verifier-staging'), 'gateway must bind only to the Mano AI staging verifier');

expect(verifier.name === 'mano-ai-verifier-staging', 'verifier Worker name must be mano-ai-verifier-staging');
expect(verifier.limits?.cpu_ms === 10, 'verifier staging CPU cap must remain 10ms on Workers Free');
expect(verifier.vars?.TLOG_ORIGIN === 'mano-ai-staging/transparency/v1', 'verifier transparency origin must use Mano AI identity');
expect(verifier.vars?.WIRESEAL_ED25519_KEY_ID === 'mano-ai-staging-v1', 'verifier staging key ID must use Mano AI identity');
expect(verifier.triggers?.crons?.length === 0, 'staging verifier cron must stay disabled until runtime smoke tests pass');
expect(verifier.d1_databases?.[0]?.database_id === 'REPLACE_WITH_MANO_AI_STAGING_D1_ID', 'verifier must use dedicated staging D1');
expect(verifier.kv_namespaces?.[0]?.id === 'REPLACE_WITH_MANO_AI_STAGING_KV_ID', 'verifier must use dedicated staging KV');
expect(verifier.hyperdrive?.[0]?.id === 'REPLACE_WITH_MANO_AI_STAGING_HYPERDRIVE_ID', 'verifier must use dedicated staging Hyperdrive');

if (process.exitCode) process.exit(process.exitCode);
console.log('[check:mano-staging] PASS: staging identity, bindings, placeholders, and Free-plan CPU caps are consistent.');
console.log('[check:mano-staging] INFO: placeholders are intentional; deployment is blocked until real staging resources and secrets are configured.');
