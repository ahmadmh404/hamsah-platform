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
