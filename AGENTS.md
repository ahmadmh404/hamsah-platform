# Hamsah

## Stack

- **Language / Runtime**: TypeScript, Node 22
- **Framework**: Expo SDK 58 (mobile), Hono (API)
- **Key dependencies**: React Native 0.88, Clerk (auth), Neon Postgres, Drizzle ORM, Mux (video), NativeWind v4, TanStack Query, Zod v4
- **Package manager**: pnpm 12.29

## Build approach

Skateboard (ship the thinnest usable whole first with a placeholder story, then grow it). Fits the firm 2026-12-20 target and frozen MVP boundary.

## Commands

```bash
# Install
pnpm install

# Dev server (all)
pnpm dev

# Dev server (mobile only)
pnpm --filter @hamsa/mobile dev

# Dev server (API only)
pnpm --filter @hamsa/api dev

# Build (all)
pnpm build

# Typecheck (all)
pnpm typecheck

# Lint (all)
pnpm lint

# Test (all)
pnpm test

# Database generate (API)
pnpm db:generate

# Database push (API)
pnpm db:push

# Database studio (API)
pnpm db:studio
```

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title.md`.

## Rules

- Anything you are sure about or outdated due version up, search the web for.
- Code is organized in four layers: `domain` (entities, value objects), `application` (use cases), `infrastructure` (DB, APIs, frameworks), `presentation` (UI, controllers)
- Dependency rule: outer layers depend on inner layers, never the reverse. Domain has zero external imports
- Use cases are thin orchestrators. They call domain logic and infrastructure interfaces, never implement business rules themselves
- Infrastructure implements interfaces defined in the domain or application layer (dependency inversion)
- No framework or ORM code (web framework, ORM, HTTP client, etc.) appears inside `domain/` or `application/`
- Entities contain business rules and enforce their own invariants. They are plain objects with no ORM decorators
- All cross boundary communication uses DTOs or plain objects. No domain entities leak into the presentation layer
- Tests: domain and application layers are unit tested with no mocks of infrastructure. Infrastructure is integration tested against real systems
- TypeScript strict mode: no `any`, exhaustive types, strict null checks
- Module structure: folder-by-feature (colocate by feature/domain)
- Consistent error handling pattern across all layers
- Conventional commit messages (feat:, fix:, chore:, etc.)
- Accessibility baseline on UI (WCAG AA)
- Consistent naming conventions (camelCase for variables, PascalCase for components, UPPER_SNAKE for constants)
- Validate environment variables at startup
- Documented public APIs with Zod schemas in shared contracts
- RTL-first: logical CSS properties only (margin-inline, padding-inline), never left/right
- No language model writes anything a parent or child sees at runtime in v1
- Children's data protected: no analytics, ads, session replay, or third-party crash SDKs
- Secrets live only on the API; the app ships public keys only
- - Before writing or modifying code involving Mux uploads, assets, playback IDs, signed URLs, webhooks, or player components (`@mux/mux-node`, `@mux/mux-player-react`, etc.), query the `mux` MCP server (`search_docs`) to verify current SDK methods, payload schemas, and webhook event types.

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
- hono: official skill `npx skills add honojs/skills`; agent CLI integration via `npx @hono/cli agent-init`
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

## Git

- integration: on
- branch prefix: feat/
- commit: per-milestone

## Context files

- [apps/mobile/AGENTS.md](apps/mobile/AGENTS.md): Expo React Native mobile app with Expo Router, NativeWind, Clerk auth
- [apps/api/AGENTS.md](apps/api/AGENTS.md): Hono API service with Drizzle ORM, Neon Postgres, Clerk session verification
- [packages/contracts/AGENTS.md](packages/contracts/AGENTS.md): Shared Zod schemas and TypeScript types for mobile/API contracts

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
