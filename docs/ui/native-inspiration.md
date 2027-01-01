# Native implementation and inspiration reference

_Updated 2027-01-01._

## Current native UI

The Expo React Native app is Arabic only and right to left. The approved native decisions are in [spec 0003](../specs/foundation/0003-design-system-ui-foundation.md). Token backed StyleSheet primitives live in `apps/mobile/components/ui/`; NativeWind logical utilities remain optional until Android RTL proof is complete.

The production mobile routes now cover the guided loop through safety screening: Home, the child editor and settings overlay, the guided intake wizard, the safety and support screen, and the situation view. Section routes live under `apps/mobile/app/(parent)/` as thin adapters into `apps/mobile/features/<feature>/`.

### App level screens

- **App loading (`app_2`)**: `features/app-state/` `AppLoadingScreen` (brand crest, «همسة», tagline, a calm status pill with a spinner, and the safety footer). It is the route `SuspenseFallback` in `apps/mobile/app/_layout.tsx`, the font loading gate, and the auth loading gate in `apps/mobile/app/index.tsx`.
- **Global error (`app_1`)**: `AppErrorScreen` (alert card with the info circle, the unexpected error copy, «إعادة المحاولة» and «العودة لتسجيل الدخول»). It is the root `ErrorBoundary` in `apps/mobile/app/_layout.tsx` and the unknown route screen in `apps/mobile/app/+not-found.tsx`.
- **Brand logo**: the shared `Logo` component in `apps/mobile/components/ui/Logo.tsx` is the one place `assets/logo.jpg` is imported (static import, typed by `apps/mobile/types/assets.d.ts`). The Home header and the app level screens render it.

### Loading skeletons

The calm, static (no shimmer) skeletons mirror the screen they replace: `features/home/.../HomeSkeleton.tsx` (chip rail, situation card, check in card, earlier list), `features/intake/.../IntakeSkeletons.tsx` (intake header, step body, review summary), and `features/children/.../ChildEditorSkeleton.tsx` (name field, age cells, gender cells). `SkeletonBlock` in `apps/mobile/components/ui/Skeleton.tsx` is the shared block.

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

The inspiration README lists Settings and Privacy, Child Editor, and Parent Gate as overlays linked from Home and the Library. Settings and the Child Editor are delivered routes (`apps/mobile/app/(parent)/settings.tsx`, `apps/mobile/app/(parent)/child-editor.tsx`); the Parent Gate dialog is delivered behind the child delete flow. The remaining screens and overlays stay planned per `docs/scope/scope.md`.

The app level states live outside the numbered screens as `app_1` (global error) and `app_2` (app loading) in the same designs folder.

## Native RTL fix

When the device language was English, React Native started the first render in LTR. `I18nManager.forceRTL(true)` only takes effect on the next reload, so the first frame showed a left to right layout.

- `apps/mobile/lib/rtl.ts` now decides when to reassert `allowRTL(true)` and `forceRTL(true)` and skips web.
- `apps/mobile/app/_layout.tsx` calls that helper and pins the root view to `direction: "rtl"` so Yoga lays out the first frame correctly while the native preference is pending.
- `apps/mobile/lib/__tests__/rtl.test.ts` and `apps/mobile/app/__tests__/layout.test.tsx` cover the behavior.

## Local API CORS for Expo web

`apps/api/src/middleware/cors.ts` allows `http://localhost:8081` outside production for local Expo web testing. It accepts the `PATCH`, `DELETE`, `GET`, `POST`, and `OPTIONS` methods plus `Content Type` and `Authorization` headers, and does not expose credentials. Preflight requests are answered before Clerk authentication runs. `apps/api/src/index.ts` registers the middleware, and `apps/api/src/middleware/cors.test.ts` covers the allowed origin, preflight, foreign origin rejection, and the production off switch.
