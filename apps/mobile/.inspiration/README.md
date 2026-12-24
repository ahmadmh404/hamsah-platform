# همسة (Hamsah) — React Native

Expo + TypeScript, Arabic only (RTL). Converted from Stitch one screen at a time.

## Run

```
npm install
npx expo start
```

Use the strip at the top (dev builds only) to flip Home between states. First launch may need one app restart for RTL to apply.

## Checks

```
npm run typecheck
npm test
npm run validate -- src/screens/HomeScreen.tsx
```

## Done

- 01 Home: default, check-in due, loading, no situations, first run, error (children loaded / nothing loaded), edge cases (5 children, long name, check-in without active card).

- 02 Child Library: default (paged, 10 at a time), loading, empty, error, loading more, load-more failure, edge cases (long child name, exactly one page, double tap).
- 03 Guided Intake: five steps, review with optional note, step saving skeleton, save error, preparing interstitial, submit error, prepare error, validation message, resume draft, and edge cases (exclusive answers, context change, double tap, back handling).

## Not yet (separate overlays)

- Settings & help sheet, child editor sheet: Home calls `onOpenSettings`, `onOpenHelp`, `onAddChild`.
- Navigation: Home → Child Library is wired with React Navigation; other callbacks show a placeholder alert.
