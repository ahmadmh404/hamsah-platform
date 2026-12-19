# Hamsah — همسة

A mobile app for parents of 3 to 5 year olds, in Arabic MSA with RTL layout.

## Stack

- **Mobile**: Expo SDK 58 + React Native + Expo Router + NativeWind v4
- **API**: Hono (Node via @hono/node-server) + Zod + Neon Postgres + Drizzle ORM
- **Auth**: Clerk
- **Media**: Mux
- **Monorepo**: pnpm + Turborepo

## Project Structure

```
hamsa/
├── apps/
│   ├── mobile/          # Expo React Native app
│   └── api/             # Hono API service
├── packages/
│   └── contracts/       # Shared Zod schemas & types
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

## Getting Started

### Prerequisites

- Node.js >= 20
- pnpm >= 9
- PostgreSQL (or Neon account)
- Clerk account
- Mux account (for video)

### Installation

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env
# Edit .env with your credentials

# Generate database schema
pnpm db:generate

# Push schema to database
pnpm db:push

# Start development servers
pnpm dev
```

### Development

```bash
# Run all apps in development mode
pnpm dev

# Run mobile app only
pnpm --filter @hamsa/mobile dev

# Run API only
pnpm --filter @hamsa/api dev

# Run linting
pnpm lint

# Run type checking
pnpm typecheck

# Run tests
pnpm test
```

### Mobile Development

The mobile app uses Expo development builds (not Expo Go). To run on a device:

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas login
eas build:configure

# Create development build
eas build --profile development --platform ios
eas build --profile development --platform android
```

### API Development

The API runs on `http://localhost:3000` by default.

```bash
# Start API with hot reload
pnpm --filter @hamsa/api dev

# Open Drizzle Studio
pnpm db:studio
```

## Environment Variables

See `.env.example` for all required variables.

## Scripts

| Command            | Description                    |
| ------------------ | ------------------------------ |
| `pnpm dev`         | Start all development servers  |
| `pnpm build`       | Build all packages             |
| `pnpm lint`        | Run ESLint on all packages     |
| `pnpm typecheck`   | Run TypeScript on all packages |
| `pnpm test`        | Run tests on all packages      |
| `pnpm db:generate` | Generate Drizzle migrations    |
| `pnpm db:push`     | Push schema to database        |
| `pnpm db:studio`   | Open Drizzle Studio            |

## License

Private — Internal use only.
