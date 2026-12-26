# Native implementation and inspiration reference

_Updated 2026-12-25._

## Current native UI

The Expo React Native app is Arabic only and right to left. The approved native decisions are in [spec 0003](../specs/foundation/0003-design-system-ui-foundation.md). Token backed StyleSheet primitives live in `apps/mobile/components/ui/`; NativeWind logical utilities remain optional until Android RTL proof is complete.

The parent Home screen is the only production mobile route delivered from the inspiration. Its screen tests and the authenticated local flow now receive a first run Home response when there are no children, and the Arabic layout renders RTL.

## Inspiration source of truth

`apps/mobile/.inspiration` is the behavioral, structural, and visual reference. It is intentionally ignored by git (`.gitignore` covers `.inspiration/`), so it exists in the working tree for local evaluation rather than as a tracked artifact.

Each design state has a folder in `apps/mobile/.inspiration/.stitch/designs/<screen>_<state>/` with:

- `code.html`: Stitch layout and copy reference.
- `screen.png`: rendered visual evaluation target.

The images are the acceptance references for the UI evaluation pass. They are not bundled into the app and remain outside git along with the rest of the inspiration package.

### Screens

- **01 Home**: default, check-in due, loading, no situations, first run, error (children loaded and nothing loaded), and edge cases (five children, a long name, and a check-in without an active card).
- **02 Child Library**: default, loading, empty, error, loading more, load more failure, and edge cases.
- **03 Guided Intake**: five steps, review, saving, save error, preparing, submit error, validation, resume draft, and edge cases.
- **04 Situation View**: guidance and story states, loading, story preparing, story failed, offline cached, support note, after story, check-in due, closed, and hand over drawer.
- **05 Kid Mode Player**: ready, playing, paused, ended, load failed, landscape, loading, playback error, and failed watched report. It always uses the warm dark theme.
- **06 One Week Check in**: three auto advancing steps, result, loading, load error, saving, save failure, already closed, and result variants.
- **07 Safety and Fallback**: support cards by reason category, resources, fallback, load error, no resources, and long labels.

### Overlays

The inspiration README lists Settings and Privacy, Child Editor, and Parent Gate as overlays linked from Home and the Library. They are design references for later slices, not current routes.

Only Home has production code in `apps/mobile/features/home/`; the other screens and overlays remain planned per `docs/scope/scope.md`.

## Native RTL fix

When the device language was English, React Native started the first render in LTR. `I18nManager.forceRTL(true)` only takes effect on the next reload, so the first frame showed a left to right layout.

- `apps/mobile/lib/rtl.ts` now decides when to reassert `allowRTL(true)` and `forceRTL(true)` and skips web.
- `apps/mobile/app/_layout.tsx` calls that helper and pins the root view to `direction: "rtl"` so Yoga lays out the first frame correctly while the native preference is pending.
- `apps/mobile/lib/__tests__/rtl.test.ts` and `apps/mobile/app/__tests__/layout.test.tsx` cover the behavior.

## Local API CORS for Expo web

`apps/api/src/middleware/cors.ts` allows `http://localhost:8081` outside production for local Expo web testing. It accepts the `PATCH`, `DELETE`, `GET`, `POST`, and `OPTIONS` methods plus `Content Type` and `Authorization` headers, and does not expose credentials. Preflight requests are answered before Clerk authentication runs. `apps/api/src/index.ts` registers the middleware, and `apps/api/src/middleware/cors.test.ts` covers the allowed origin, preflight, foreign origin rejection, and the production off switch.
