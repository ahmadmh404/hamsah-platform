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
- Module structure: folder-by-feature (colocate by feature/domain); keep feature implementation within its owning feature rather than a catch-all shared folder.
- Mobile features MUST be organized feature-first under `apps/mobile/features/<feature>/`, with code owned by its feature rather than a catch-all folder. Create only directories actually needed, never empty/speculative ones: `api/` for remote calls, `types/` for feature-owned types, `lib/` for pure logic and view-model derivation, `data/` for feature-owned static data/copy, `components/` for UI, and `screens/` for screen composition. Use `hooks/` when async/stateful orchestration is needed; keep `lib/` pure. `components/` follows the inspiration hierarchy `atoms/`, `molecules/`, `organisms/` (primitives → compositions → cohesive sections). Omit unused directories. Keep reusable app-wide primitives in the design system. Expo Router files are thin adapters connecting routes to feature screens and contain no feature UI or behavior.
- `apps/mobile/.inspiration` is the required behavioral, structural, and UI-layering reference—not optional visual inspiration. Before implementing or changing mobile behavior/UI, inspect the matching inspiration screen, hook, view-model/utilities, types/data, and atom/molecule/organism layers. Follow the same separation: screens compose the view and connect hooks; hooks own async/stateful orchestration; pure `lib/` modules derive independently testable view models; organisms compose molecules, and molecules compose atoms. Components receive data and callbacks through explicit props and focus on rendering. Keep API access, state transitions, derivation, copy/formatting, and rendering in the correct modules rather than jamming UI and logic together. Every component has one cohesive responsibility and MUST stay below 300 lines; split it before approaching that limit.
- Stay inside the approved feature/spec scope. Do not add adjacent flows, screens, forms, or CRUD behavior because they seem related. Deliver the smallest complete slice; ask for clarification only when the approved scope itself is ambiguous.
- Shared contracts MUST be organized feature/capability-first under `packages/contracts/src/<feature>/`; never accumulate unrelated schemas or DTOs in a monolithic file or public barrel. Keep each strict request/response wire schema focused on a cohesive boundary, with inferred/exported DTO types beside the schemas; validate identifiers and relevant constraints. Split growing capabilities into cohesive modules, not arbitrary fragments. Put cross-cutting contracts (errors, pagination, health, auth) in focused modules. Colocate boundary tests with the corresponding contract modules and cover valid/invalid payloads, unknown keys, and identifier constraints as relevant. `src/index.ts` is a small re-export-only public barrel; callers import from a capability entrypoint or that barrel and never redefine shared contracts.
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
- House pattern: `apps/api/src/features/intake/` and `apps/mobile/features/intake/` are the reference for backend layering, mobile module layout, contracts, tests, and the mobile loader (specs 0008 and 0009). A new feature copies this shape; `apps/mobile/features/<feature>/hooks/use-<feature>-loader.ts` owns its remote data load behind a discriminated `phase` (`loading` | `load_error` | `ready`) and a `retry`, with a colocated `*.test.ts`.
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

## Code Robustness & Maintainability

Treat all code as asynchronous communication with future developers. Optimize for clarity of intent, strict boundaries, and resilience against accidental misuse.

### 1. Communicate Intent Clearly

• Self-Documenting Constructs: Choose data structures, types, and control flows that express why the code exists, not just what it does.
• Principle of Least Surprise: Follow standard language idioms and predictable naming. Avoid clever one-liners, hidden side effects, or unexpected mutations.
• Comments Explain "Why": Do not write comments that narrate the syntax. Reserve comments for business context, trade-offs, non-obvious edge cases, and architectural constraints.

### 2. Constrain Types & Make Illegal States Unrepresentable

• Tighten Data Boundaries: Never use loose primitives (like raw strings, generic dictionaries, or untyped objects) when a domain-specific type, enum, union, or structured object can enforce valid values.
• Explicit Nullability: Treat optional or nullable values as explicit edge cases. Narrow types early at system boundaries so core business logic operates on guaranteed, valid data.
• Immutability by Default: Prefer immutable data structures and read-only properties unless mutation is strictly required by the domain.

### 3. Protect Invariants & Encapsulate State

• Validate at Construction: Enforce domain invariants when an object or entity is created so it cannot exist in a half-initialized or invalid state.
• Minimize Public Surface Area: Expose only the minimal interface required by callers. Hide internal representations so future maintainers can refactor internals without breaking consumers.
• Single Responsibility: Keep functions, modules, and classes focused on one cohesive concept. Split logic when a unit requires complex conditional branching to handle unrelated behaviors.

### 4. Design for Safe Evolution

• Loose Coupling: Depend on narrow interfaces or abstractions rather than concrete implementations across module boundaries.
• Fail Fast & Loudly: Surface invalid states, broken assumptions, and boundary errors immediately with descriptive, actionable error types rather than silently falling back or returning ambiguous defaults.
• Tests as Living Documentation: Write deterministic tests that verify observable behavior and edge-case invariants rather than brittle internal implementation details.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
