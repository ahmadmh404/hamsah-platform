# همسة (Hamsah)

A mobile app that helps an Arabic-speaking parent of a 3 to 5 year old work through one everyday behavior situation: a guided five step intake, a safety screen, a reviewed guidance card, a short story the child watches in a locked Kid Mode, and a short check-in one week later.

Arabic (Modern Standard Arabic), right to left, phone first. In v1 no language model writes anything a parent or child sees at runtime; guidance and story come from a pre-authored, human reviewed library.

## The product in one paragraph

A parent describes a situation in five short steps (child's age, behavior, context, what they tried, an optional note). The app screens the answers for safety first. A concerning answer routes to a support screen with no guidance and no story. A normal answer shows a reviewed guidance card, then a story the child watches in a safe player with no ads, no autoplay and no external suggestions. A week after watching, the parent answers three short questions about what happened.

The product is an educational support tool, never a diagnosis or a treatment.

## Repository layout

```
hamsah/
├── apps/
│   ├── mobile/          # Expo React Native app (Expo Router, NativeWind, Clerk)
│   └── api/             # Hono API service (Drizzle, Neon Postgres, Clerk session)
├── packages/
│   └── contracts/       # Shared Zod schemas and DTO types
├── docs/                # Product, scope, specs, backend specification
├── seed/                # Content library seeds, safety terms, banned phrases
├── scripts/             # Contract drift check and helper scripts
├── tools/               # Story renderer prototypes
└── turbo.json, pnpm-workspace.yaml, package.json
```

## Stack

- **Mobile**: Expo SDK 58, React Native 0.88, Expo Router, NativeWind v4, TanStack Query, Clerk Expo
- **API**: Hono (Node 22 via @hono/node-server), Zod v4, Drizzle ORM, Neon Postgres, Clerk backend
- **Shared**: `@hamsa/contracts` with strict Zod schemas and inferred DTO types
- **Tooling**: pnpm workspaces, Turborepo, TypeScript strict, ESLint, Prettier, Vitest, Jest, Husky and lint-staged

## Getting started

### Prerequisites

- Node.js 22.13 or newer
- pnpm 12.29 (the version pinned in `packageManager`)
- A Neon PostgreSQL database (or any PostgreSQL)
- A Clerk application
- A Mux account for placeholder playback ids

### Install

```bash
pnpm install
```

### Environment

Copy the example files and fill in your own values. Never commit real keys.

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env.local
cp apps/mobile/.env.example apps/mobile/.env.local
```

`apps/api/.env.local` needs `DATABASE_URL`, `CLERK_SECRET_KEY`, `GATE_TOKEN_SECRET` and the optional Mux placeholder ids. The API fails fast at startup when a required secret is missing. `apps/mobile/.env.local` only needs `EXPO_PUBLIC_API_BASE_URL` and `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`; secrets live on the API only.

### Database

```bash
pnpm db:generate   # generate Drizzle migrations from the schema
pnpm db:push       # push the schema to the database
pnpm db:studio     # open Drizzle Studio
```

### Run

```bash
pnpm dev                                  # all workspaces
pnpm --filter @hamsa/api dev              # API only, http://localhost:3000
pnpm --filter @hamsa/mobile dev           # mobile only (Expo dev client)
```

The mobile app uses Expo development builds, not Expo Go. Build one with EAS (`eas build --profile development --platform android`) and open it against your dev server.

## Commands

| Command                | Description                                             |
| ---------------------- | ------------------------------------------------------- |
| `pnpm dev`             | Start all development servers                           |
| `pnpm build`           | Build all packages                                      |
| `pnpm lint`            | Run ESLint on all packages                              |
| `pnpm typecheck`       | Run TypeScript on all packages                          |
| `pnpm test`            | Run tests on all packages                               |
| `pnpm contracts:check` | Check contract drift between mobile and API             |
| `pnpm check`           | Lint, typecheck, test and contract drift check together |
| `pnpm format`          | Prettier write across the repo                          |
| `pnpm db:generate`     | Generate Drizzle migrations                             |
| `pnpm db:push`         | Push schema to database                                 |
| `pnpm db:studio`       | Open Drizzle Studio                                     |

## Architecture rules (short version)

- Code is layered: `domain`, `application`, `infrastructure`, `presentation`. Outer layers depend on inner layers; domain has no external imports.
- Use cases are thin orchestrators. Infrastructure implements ports declared in the application layer.
- Cross boundary communication uses DTOs and strict Zod contracts in `packages/contracts/src/<feature>/`.
- Mobile features live feature first under `apps/mobile/features/<feature>/` and load remote data through a `use-<feature>-loader` hook with a `phase` and a `retry`.
- Children's data is protected: no analytics, no ads, no session replay, no third-party crash SDKs.
- RTL first: logical properties only, no left or right.
- The full rule set lives in `AGENTS.md` and the nested `apps/*/AGENTS.md` files.

## Documentation

- **Scope and plan**: `docs/scope/scope.md` (12 features, v1 MVP)
- **Product decisions**: `docs/project-doc.md`
- **Specs**: `docs/specs/` (foundation 0001 to 0005, slice 01 0006 to 0010)
- **Backend specification**: `docs/backend/README.md` (v1 approved, v2 proposed)
- **UI references**: `docs/ui/`
- **Agent and contributor rules**: `AGENTS.md`, `apps/mobile/AGENTS.md`, `apps/api/AGENTS.md`, `packages/contracts/AGENTS.md`

## Status

Active development, v1 MVP. The guided loop is in place through safety screening (features 1 to 8). The guidance card, story stub and Kid Mode, weekly check-in, and data export and delete are next. v2 (chat intake, composed stories, audio-only, operator tools) is proposed and behind flags that default off.

## Contributing

Issues and pull requests are welcome. Keep changes inside the approved feature or spec scope, follow the rules in `AGENTS.md`, and make sure `pnpm check` passes before you open a pull request. Conventional commit messages (`feat:`, `fix:`, `chore:`).

## License

Not yet set. Treat the code as source available for review until a license is added. Do not assume any right to reuse or redistribute.
