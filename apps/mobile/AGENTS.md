# Mobile App (Expo React Native)

## Overview

The mobile app is a React Native application built with Expo SDK 58, using Expo Router for navigation, NativeWind for styling, and Clerk for authentication. It targets iOS and Android with Arabic MSA RTL layout, phone-first design.

## Key files

| File                   | Owns                                            |
| ---------------------- | ----------------------------------------------- |
| app/_layout.tsx        | Root layout with providers and safe area        |
| app/(auth)/sign-in.tsx | Email/password sign-in flow with Clerk          |
| app/(parent)/home.tsx  | Parent home screen with children and situations |
| app/(kid)/player.tsx   | Kid mode story player (placeholder)             |
| lib/providers.tsx      | TanStack Query, Clerk providers                 |
| global.css             | NativeWind design tokens                        |
| tailwind.config.js     | Tailwind configuration with RTL support         |

## Commands

```bash
# Dev server
pnpm --filter @hamsa/mobile dev

# Build
pnpm --filter @hamsa/mobile build

# Typecheck
pnpm --filter @hamsa/mobile typecheck

# Lint
pnpm --filter @hamsa/mobile lint

# Test
pnpm --filter @hamsa/mobile test
```

## Conventions

- Expo Router with route groups: `(auth)`, `(parent)`, `(kid)`
- Mobile features MUST be feature-first under `features/<feature>/`; keep each feature's implementation in its own folder rather than a catch-all shared folder. Create only directories the feature actually needs—never empty or speculative placeholders: `api/` for remote calls, `types/` for feature-owned types, `lib/` for pure logic and view-model derivation, `data/` for feature-owned static data/copy, `components/` for UI, and `screens/` for screen composition. Add `hooks/` only when async/stateful orchestration is needed. A feature may omit any unused directory.
- Follow the inspiration's component hierarchy under `components/atoms/`, `components/molecules/`, and `components/organisms/`: atoms are UI primitives, molecules compose atoms, and organisms compose molecules into cohesive sections. Screens compose those sections. Keep app-wide reusable primitives in the design system. Pass component data and actions through explicit props; do not make visual components own data fetching or feature state transitions.
- `apps/mobile/.inspiration` is the required behavioral, structural, and UI-layering reference—not merely visual inspiration. Before implementing or changing mobile behavior/UI, inspect the corresponding inspiration screen, hook, view-model/utilities, types/data, and atom/molecule/organism components. Follow the same separation and composition pattern: screens connect the feature UI and hooks; hooks own async/stateful orchestration; pure `lib/` functions derive view models and are independently testable; components focus on rendering and callbacks. Keep API access in `api/`, static copy/data in `data/`, and derivation/formatting in the appropriate pure modules instead of jamming UI and logic together.
- Expo Router route files are thin adapters that only connect routes to feature screens. Every component MUST have one cohesive responsibility and stay below 300 lines; split by responsibility before approaching the limit. Keep changes inside the approved spec: do not add adjacent behavior, screens, forms, or CRUD flows just because they seem related.
- Remote data loading goes through a dedicated loader hook `features/<feature>/hooks/use-<feature>-loader.ts` (the reference is `features/intake/hooks/use-intake-loader.ts`): it owns the load, exposes a discriminated `phase` (`loading` | `load_error` | `ready` with the loaded data) plus a `retry`, guards stale responses with a token ref, cleans up on unmount, and has a colocated `*.test.ts`. The screen renders the calm loading, the calm retryable error, then the content. A feature may keep a richer phase only when its UI needs distinct states (home keeps `first_run` and its two error kinds). Do not derive load phase ad hoc inside a screen or a larger hook.
- Contracts belong in focused feature/capability modules under `packages/contracts/src/<feature>/`, with strict request/response schemas, inferred DTO types next to schemas, and boundary tests colocated by module. Split growing capabilities into cohesive modules; put cross-cutting errors, pagination, health, and auth in separate focused modules. Keep `src/index.ts` a small re-export-only public barrel. Never grow a monolithic contracts file or duplicate shared contract definitions.
- Gestures and back navigation disabled inside `(kid)` route group
- NativeWind v4 with logical RTL classes (`ms-`, `ps-`, `start-`)
- StyleSheet fallback if NativeWind logical classes fail RTL spike
- React Native Reusables for Dialog, AlertDialog, RadioGroup, Switch, Collapsible, Progress
- @gorhom/bottom-sheet for bottom drawers
- expo-localization plugin with `forcesRTL: true` (Arabic only)
- Fonts: IBM Plex Sans Arabic and Baloo Bhaijaan 2 via expo-font
- @clerk/expo with token cache in expo-secure-store
- TanStack Query with typed API client from @hamsa/contracts
- expo-video for Mux HLS playback with signed tokens
- Kid mode: full screen, system bars hidden, back intercepted, screen awake
- Local notifications via expo-notifications (no push server in v1)
- Offline guidance cache in encrypted expo-secure-store
- No analytics, ads, session replay, or third-party crash SDKs
- Before installing native modules, modifying app.json/app.config.ts, or writing Expo Router, EAS, or SDK-specific code, query the expo MCP server (search_documentation / add_library) to verify SDK compatibility and current APIs rather than guessing or running raw npm install.
- Before building or modifying UI screens, fetch the screen metadata, design system tokens, and source HTML via the stitch MCP server (get_screen, list_design_systems) to match the project's exact layout and styling, and never create, edit, or delete Stitch projects or screens unless explicitly requested.

## Expo & EAS Workflows (MCP)

- **Documentation:** Always query the `expo` MCP server for official Expo SDK and EAS documentation (e.g., configuring `eas.json`, builds, and updates) before writing configuration files or installing native dependencies.
- **Package Management:** Use `expo` MCP tools or `pnpm expo install` instead of `pnpm add` to ensure SDK-compatible package versions.
- **EAS Builds & Cloud Logs:** Use the `expo` MCP tools (`build_list`, `build_info`, `build_logs`, `build_run`) to inspect build statuses, read failure logs, and trigger EAS builds.
- **Local App Logs & UI:** When the local dev server is running with `EXPO_UNSTABLE_MCP_SERVER=1`, use the `expo` MCP local tools to capture console logs, inspect the router sitemap, and verify UI changes before asking the user to test manually.

## Gotchas

- Never verify in Expo Go (resets RTL settings, cannot run Clerk native components)
- Use EAS development builds only
- NativeWind v4 was in RC; pin exact version and test RTL logical classes
- Clerk session must be verified on API via @clerk/backend on every request
- App ships public keys only; secrets (Clerk secret, Mux keys, DB URL) live on API only
- RTL: never use `left`/`right`, `marginLeft`/`marginRight`, `paddingLeft`/`paddingRight`, `borderLeft*`/`borderRight*`, or `textAlign: "left"|"right"`

## Skills and MCP servers

### Agent skills

- [vercel-react-best-practices](.agents/skills/vercel-react-best-practices/): `vercel-labs/agent-skills`, React/Next.js performance optimization
- [vercel-react-native-skills](.agents/skills/vercel-react-native-skills/): `vercel-labs/agent-skills`, React Native performance optimization
- [find-skills](.agents/skills/find-skills/): `vercel-labs/skills`, discover and install agent skills

### Tooling skills

- expo: `npx skills add expo/skills --skill '*'` installs 25 Expo/EAS agent skills. Framework (open source) skills: expo-overview (entry point), expo-project-structure, expo-router, expo-native-ui, expo-animation, expo-ui, expo-design-system, expo-data-fetching, expo-dom, expo-web-to-native, expo-module, expo-brownfield, expo-dev-client, expo-examples, expo-app-clip, expo-upgrade. Services & paid distribution: eas-app-stores (build+submit to App Store/Play), eas-hosting, eas-workflows, eas-observe, eas-update, eas-update-insights, eas-simulator. Experimental: expo-mascot, expo-migrate-module.
- clerk: official skill `npx skills add clerk/skills`; MCP remote `https://mcp.clerk.com/mcp` or local `npx @clerk/clerk-mcp@latest`
- zod: community skill `npx skills add anivar/zod-skill`
- mux: MCP remote `https://mcp.mux.com` or local `npx -y @mux/mcp@latest`
- stitch: official skill `npx skills add https://github.com/google-labs-code/stitch-skills --skill stitch::react-native`; remote MCP `https://stitch.googleapis.com/mcp` (requires API key)
- hono: official skill `npx skills add honojs/skills`; agent CLI integration via `npx @hono/cli agent-init`. Hono CLI (`npx hono routes`, `npx hono snapshot`, `npx hono request`) is a local CLI tool, not an MCP server — verify Hono routes with CLI snapshots.

### MCP servers

- neon (connected)
- expo (connected) — remote `https://mcp.expo.dev/mcp`, requires OAuth sign-in via browser
- stitch (recommended)
- Clerk (remote `https://mcp.clerk.com/mcp` or local `npx @clerk/clerk-mcp@latest`)
- Mux (remote `https://mcp.mux.com` or local `npx -y @mux/mcp@latest`)
- drizzle-kit (local `npx --no-install drizzle-kit mcp`)
- Hono CLI (local `npx @hono/cli agent-init`)

## Related specs

- [0001 Stack & Architecture](../docs/specs/0001-stack-architecture.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
