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
- 04 Situation View: guidance + story ready, loading, error, story preparing (polls quietly), story failed with retry, offline cached, support note, and derived states (after-story, check-in due, closed), plus edge cases (hand-over drawer, double retry tap, failed retry, long content).
- 05 Kid Mode Player: ready, playing, paused, ended (end card), load failed, landscape layout, plus loading, playback error and failed «watched» report. Always warm-dark. Talks to a `PlayerEngine` interface (a timer-based mock ships; the real Mux player is not wired).
- 06 One-Week Check-in: three auto-advancing steps, result, loading, load error, saving, save failure (answers kept), plus result variants (support note when harder, reopen guidance, new intake) and an already-closed check-in.

- 07 Safety and Fallback: support card per reason category, resources (call / web, https only), fallback layout, load error, no resources, long labels. Reached from Guided Intake when the case is not resolved; «عدّل إجاباتي» reopens the intake with the draft.
- Overlays (linked to Home): Settings & Privacy sheet, Child Editor sheet and the Parent Gate.
  - Home `onAddChild` opens the editor (add); `onOpenSettings` opens settings; the Library header opens the editor (edit).
  - Children: add, edit, delete (confirm, then parent gate). Limit of 5. Home and the Library refresh after every change.
  - Settings: theme (applied app-wide), weekly reminder, channel, quiet hours (3 presets), export, delete all data (confirm, then gate, then back to first run). Each change saves at once and rolls back on failure.
  - Parent Gate: number-word prompt, press-and-hold alternative, 60 s cooldown after 3 wrong answers. The answer lives only in the service. Kid Mode uses it to leave.
  - Backend is `MockRepository` (in memory, `failNext(...)` injects faults). Swap `services`, `changes` and `loadHome` in `App.tsx` for the real API.

## Not yet

- Help sheet (the «المساعدة» links show a placeholder alert), sign in / sign up screens, sign out.
- Navigation: Check-in does not route to Safety and Fallback yet.
