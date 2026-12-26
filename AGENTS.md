# Cloudflare Workers

STOP. Your knowledge of Cloudflare Workers APIs and limits may be outdated. Always retrieve current documentation before any Workers, KV, R2, D1, Durable Objects, Queues, Vectorize, AI, or Agents SDK task.

## Docs

- https://developers.cloudflare.com/workers/
- MCP: `https://docs.mcp.cloudflare.com/mcp`

For all limits and quotas, retrieve from the product's `/platform/limits/` page. eg. `/workers/platform/limits`

## Commands

Use `pnpm` (never npm/yarn).

| Command           | Purpose                                                        |
| ----------------- | -------------------------------------------------------------- |
| `pnpm dev`        | Local development                                              |
| `pnpm check`      | Every gate CI runs: lint + types, format, typegen, tests       |
| `pnpm lint:fix`   | oxlint (type-aware + type check) with autofix                  |
| `pnpm format`     | Format with oxfmt                                              |
| `pnpm cf-typegen` | Regenerate `worker-configuration.d.ts` after changing bindings |
| `pnpm run deploy` | Deploy to Cloudflare. Live site: only when the user asks       |

Never run bare `wrangler types`: it generates `Env` instead of `CloudflareBindings`. Never edit or format
`worker-configuration.d.ts` by hand. oxlint and oxfmt replace ESLint and Prettier; do not add them back.

## Node.js Compatibility

https://developers.cloudflare.com/workers/runtime-apis/nodejs/

## Errors

- **Error 1102** (CPU/Memory exceeded): Retrieve limits from `/workers/platform/limits/`
- **All errors**: https://developers.cloudflare.com/workers/observability/errors/

## Product Docs

Retrieve API references and limits from:
`/kv/` · `/r2/` · `/d1/` · `/durable-objects/` · `/queues/` · `/vectorize/` · `/workers-ai/` · `/agents/`

## Best Practices (conditional)

If the application uses Durable Objects or Workflows, refer to the relevant best practices:

- Durable Objects: https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/
- Workflows: https://developers.cloudflare.com/workflows/build/rules-of-workflows/
