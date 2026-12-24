# Shared Contracts

## Overview

Shared Zod schemas and TypeScript types for mobile/API contracts. Ensures type-safe communication between the Expo mobile app and Hono API service. Published as @hamsa/contracts package in the pnpm workspace.

## Key files

| File             | Owns                                            |
| ---------------- | ----------------------------------------------- |
| src/index.ts     | Small public barrel exporting feature contracts |
| src/<feature>/*  | Focused wire schemas and inferred DTO types     |
| package.json     | Package config with zod dependency              |
| tsconfig.json    | TypeScript config with strict mode              |
| vitest.config.ts | Vitest configuration                            |

## Commands

```bash
# Typecheck
pnpm --filter @hamsa/contracts typecheck

# Test
pnpm --filter @hamsa/contracts test
```

## Conventions

- Organize contracts feature/capability-first under `src/<feature>/` (for example, `src/children/` and `src/home/`). Keep unrelated capabilities out of the same module; do not create a monolithic schemas/DTO file or accumulate definitions in `src/index.ts`.
- Keep each schema module focused on one cohesive wire boundary. Define strict request/response schemas, validate identifiers and relevant business constraints at the boundary, and declare inferred/exported DTO types next to their schemas with `z.infer<typeof Schema>`. Export wire contracts only; do not expose persistence/domain-only models unless they are genuinely part of the shared API contract.
- Split a capability into cohesive modules when it improves clarity (for example, requests, responses, or shared feature primitives), but avoid arbitrary fragmentation. Put cross-cutting contracts—errors, pagination, health, and auth—in their own focused modules.
- Colocate contract boundary tests with their schema modules. Cover valid and invalid payloads, rejection/handling of unknown keys according to the contract, and identifier/constraint cases as relevant.
- Keep `src/index.ts` a small re-export-only public barrel. Consumers may import from a capability entrypoint or the barrel. Mobile and API must consume the shared schemas/types and never redefine the same wire contract.
- All shared types defined as Zod schemas with `z.infer<>` for TypeScript types
- Schemas cover: Parent, Child, Situation, GuidanceSnapshot, GateChallenge, CheckIn, ContentEntry
- Standard error response: `ErrorResponseSchema`
- Health response: `HealthResponseSchema`
- Pagination params and paginated response helpers
- Auth request schemas: SignInRequest, VerifyCodeRequest
- Version pinned to zod v4
- No runtime dependencies beyond zod
- Types imported via `@hamsa/contracts` path alias in mobile and API

## Gotchas

- Keep mobile and API types in sync; contract drift breaks type safety
- CI should enforce contract compatibility (not yet configured)
- Zod v4 has breaking changes from v3; pin version explicitly
- All timestamps as ISO datetime strings
- UUIDs as string with `.uuid()` validation

## Skills and MCP servers

### Agent skills

- [architect](.agents/skills/architect/): `JavaScript-Mastery-Pro/skills`, system design, multi-file planning, tech stack decisions
- [audit](.agents/skills/audit/): `JavaScript-Mastery-Pro/skills`, context bootstrapping, AGENTS.md creation
- [check](.agents/skills/check/): `JavaScript-Mastery-Pro/skills`, verification, senior code review
- [debug](.agents/skills/debug/): `JavaScript-Mastery-Pro/skills`, root-cause analysis, bug fixing
- [develop](.agents/skills/develop/): `JavaScript-Mastery-Pro/skills`, feature implementation, UI/backend building
- [document](.agents/skills/document/): `JavaScript-Mastery-Pro/skills`, PR descriptions, changelogs, release notes
- [scope](.agents/skills/scope/): `JavaScript-Mastery-Pro/skills`, requirements breakdown, feature planning
- [sync](.agents/skills/sync/): `JavaScript-Mastery-Pro/skills`, git ops, AGENTS.md maintenance
- [test](.agents/skills/test/): `JavaScript-Mastery-Pro/skills`, unit/integration test generation
- [vercel-react-best-practices](.agents/skills/vercel-react-best-practices/): `vercel-labs/agent-skills`, React/Next.js performance optimization
- [vercel-react-native-skills](.agents/skills/vercel-react-native-skills/): `vercel-labs/agent-skills`, React Native performance optimization
- [find-skills](.agents/skills/find-skills/): `vercel-labs/skills`, discover and install agent skills

### Tooling skills

- expo: official skill `npx skills add expo/skills`; community performance skill `npx skills add https://github.com/vercel-labs/agent-skills --skill react-native-skills`; official MCP server (EXPO_UNSTABLE_MCP_SERVER=1), remote `https://expo.dev`, local dev package `pnpm expo install expo-mcp --dev`
- hono: official skill `npx skills add honojs/skills`; agent CLI integration via `npx @hono/cli agent-init`. Hono CLI (`npx hono routes`, `npx hono snapshot`, `npx hono request`) is a local CLI tool, not an MCP server — verify Hono routes with CLI snapshots.
- drizzle: official skill `pnpm exec drizzle-kit skills`; MCP via `npx --no-install drizzle-kit mcp`
- clerk: official skill `npx skills add clerk/skills`; MCP remote `https://mcp.clerk.com/mcp` or local `npx @clerk/clerk-mcp@latest`
- zod: community skill `npx skills add anivar/zod-skill`
- mux: MCP remote `https://mcp.mux.com` or local `npx -y @mux/mcp@latest`
- stitch: official skill `npx skills add https://github.com/google-labs-code/stitch-skills --skill stitch::react-native`; remote MCP `https://stitch.googleapis.com/mcp` (requires API key)

### MCP servers

- neon (connected)
- expo (connected)
- stitch (recommended)
- Clerk (remote `https://mcp.clerk.com/mcp` or local `npx @clerk/clerk-mcp@latest`)
- Mux (remote `https://mcp.mux.com` or local `npx -y @mux/mcp@latest`)
- drizzle-kit (local `npx --no-install drizzle-kit mcp`)
- Hono CLI (local `npx @hono/cli agent-init`)

## Related specs

- [0001 Stack & Architecture](../docs/specs/0001-stack-architecture.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
