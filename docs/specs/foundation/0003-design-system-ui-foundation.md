# 0003. Design system & UI foundation

**Status:** Implemented; unit tests, typecheck, lint, and Expo web export verified. Android development-build RTL/keyboard/safe-area proof remains open.  
**Platform:** Expo SDK 58 / React Native 0.88, Android-first; Arabic MSA, RTL, phone-first.  
**Supersedes:** The web-only implementation choices in [`docs/ui/design-system.md`](../../ui/design-system.md) where they conflict with this spec. Product copy, color intent, accessibility rules, and anti-patterns remain source material when applicable.

## Context and goals

The scaffold's mobile screens are placeholders using unrelated inline styles, English text, default buttons, and physical spacing. Global NativeWind tokens are cool blue/gray rather than the approved warm cream/sage palette; RTL logical-class support is not proven. Establish a coherent, accessible foundation without adding a component framework, changing auth/navigation behavior, or building feature screens.

The existing project config and in-repo design docs were reviewed. The named architect/develop/check/sync/document skills are listed in `$HOME/.config/kilo/AGENTS.md`, but their implementation files are not installed in that user config; this spec is the explicit implementation contract for the session.

The parent uses the app at night, on a mid-range phone, often one-handed. Optimize for reassurance and reading before decoration. Prefer native controls with clear accessibility state. Keep the first vertical slice thin: global tokens, semantic typography/spacing, a small set of primitives, and one preview/demo screen exercising them.

## Decision

1. **Source of truth:** this spec defines native decisions. Keep `docs/ui/design-system.md` as historical web guidance; do not mechanically port its Shadcn/Radix/DOM requirements.
2. **Styling:** NativeWind v4 remains installed, but core primitives use token-backed `StyleSheet` styles in v1. NativeWind logical utilities are optional ergonomics only after the RTL proof in §7. Never make correct RTL depend on unsupported or unverified classes.
3. **Tokens:** export typed JS tokens in `apps/mobile/design/tokens.ts`; mirror the relevant colors in `global.css` and Tailwind theme. Components consume JS tokens so React Native styles and NativeWind remain aligned. Avoid duplicate local hex values in screens/components.
4. **Direction:** Arabic is the only v1 locale. App root declares Arabic and RTL for native and web; layout code uses `start` / `end` and `writingDirection`, never physical left/right properties. Test native RTL behavior and the web bundle independently.
5. **Typography:** load IBM Plex Sans Arabic for body/UI and Baloo Bhaijaan 2 for display through Expo font hooks at the root. Keep components in a font-independent loading state until fonts are ready; no FOUT into the sign-in screen.
6. **Themes:** support light and warm-dark tokens. Components accept an explicit theme token set or read an app-level theme context; Kid Mode always uses warm-dark independently of parent preference. Use system theme until preference persistence exists.
7. **Motion:** static by default; use brief opacity transitions only where needed, respect reduced-motion when the platform exposes it, no bounce, shimmer, looping or sound outside story playback.

## Tokens

### Colors

**Light**

| Token               | Hex       | Use                                   |
| ------------------- | --------- | ------------------------------------- |
| background          | `#FBF6EE` | App canvas                            |
| foreground          | `#2E2A26` | Primary text                          |
| card                | `#FFFDF9` | Raised/reading surfaces               |
| primary             | `#3F6E5C` | Main action; white label              |
| primaryForeground   | `#FFFFFF` | Main-action label                     |
| secondary           | `#F1E4D0` | Quiet secondary surface               |
| secondaryForeground | `#4A3F33` | Text on secondary                     |
| accent              | `#F3D9C4` | Selected/"say this" surface           |
| accentForeground    | `#5A3A22` | Text on accent                        |
| muted               | `#EFE7DA` | Quiet surface/loading blocks          |
| mutedForeground     | `#6B6258` | Supporting text                       |
| destructive         | `#B3472F` | Destructive action/marker only        |
| border              | `#E3D8C6` | Decorative dividers/card edges only   |
| input               | `#8A7F6B` | Visible control boundary              |
| ring                | `#3F6E5C` | Focus/pressed accessibility indicator |

**Warm dark**

| Token               | Hex       |
| ------------------- | --------- |
| background          | `#1B1A17` |
| foreground          | `#F1EADF` |
| card                | `#25231F` |
| primary             | `#8FC3AC` |
| primaryForeground   | `#12231C` |
| secondary           | `#332E27` |
| secondaryForeground | `#EADFCC` |
| accent              | `#3B2F27` |
| accentForeground    | `#F4D9BF` |
| muted               | `#2D2A25` |
| mutedForeground     | `#B5AA9B` |
| destructive         | `#E8806A` |
| border              | `#3A362F` |
| input               | `#867E6D` |
| ring                | `#8FC3AC` |

Contrast acceptance is measured on rendered text/surfaces: body text ≥ 7:1 where practical, other text ≥ 4.5:1, interactive boundary/focus ≥ 3:1. If a pair fails, adjust the token in favor of readable contrast; decorative borders are not treated as the control affordance.

### Typography

- Body/UI: IBM Plex Sans Arabic; display: Baloo Bhaijaan 2. Existing Expo font packages are already installed.
- Tokens in device-independent pixels: display 36/line-height 54 weight 700; screen title 28/43 weight 700; section heading 22/37 weight 600; reading body 19/37 weight 400; default body 17/32 weight 400; helper 15/27 weight 400; button 17/26 weight 600.
- No Arabic tracking, italics, uppercase transforms or faux bold. Western numerals for ages/timers via `ar-u-nu-latn` formatting.
- At least 15 px for helper text. Support system font scaling; do not clip at 200%.

### Spacing, shapes, elevation

- 4 px base rhythm; 8 px minimum between touch targets; 16 px card interior; 24 px between cards; 32 px between screen sections.
- Page gutter 16 px at 360–390 width; content max width 640 px on larger web/tablet layouts, with the same single-column flow.
- Controls 12 px radius; cards 20 px; dialogs/drawers 24 px; pills fully rounded.
- One soft light-theme shadow (`0 4px 24px rgba(46,42,38,0.08)`); dark surfaces use a border instead. Avoid layered shadows.
- Safe-area padding is logical/content-first and handled through `SafeAreaView`/insets, not hard-coded left/right spacing.

## Foundation components

Create `apps/mobile/components/ui/` primitives with typed props, semantic roles, accessibility labels/states and token-backed styles:

- `Text`: variants `display`, `title`, `heading`, `body`, `bodyLarge`, `caption`, `button`; defaults to body font, Arabic writing direction and start alignment.
- `Screen`: safe-area-aware scrollable/non-scrollable page shell, logical gutters, optional centered max-width.
- `Button`: primary/secondary/quiet/destructive variants; disabled/loading states; minimum 48×48 hit target; loading label exposed accessibly; never relies on color alone.
- `Card`: surface, border and spacing variants; static container (use a real button wrapper for interactive cards).
- `TextField`: labelled input, helper/error text, invalid state, logical alignment, minimum 48 px height and keyboard integration.
- `OptionCard`: accessible selected/unselected state, >=56 px height, full-card activation and visible non-color-only selected indicator.
- `Divider` and `FocusRing`/pressed styles only as required by platform behavior.

No UI kit dependency is added in this foundation phase. Do not add icon packages for decorative-only UI; use text labels and the existing platform affordances.

## Accessibility and RTL rules

- WCAG 2.2 AA baseline: accessible names in Arabic, control roles/states, 48×48 minimum target, 8 px separation, visible focus/pressed state, contrast checks, font scaling to 200%, keyboard reaches every web control.
- Use `paddingStart`, `marginEnd`, `start`, `end`, `textAlign: "auto"` or explicit `writingDirection: "rtl"`; no `left`/`right`, `marginLeft`/`marginRight`, `paddingLeft`/`paddingRight`, `borderLeft*`/`borderRight*` in app presentation code.
- Directional glyphs must render correctly in RTL; avoid adding directional icons until an icon source and mirroring rule are decided. Media play glyph is not mirrored.
- Focus/keyboard: text fields must scroll into view when the keyboard opens; fixed actions must not be obscured. Use `KeyboardAvoidingView` or insets with platform-verified behavior.
- Reduce/disable nonessential motion. Error text is inline and neutral; do not use red page fills, blame copy, toasts for errors visible in context, or success celebration.

## RTL and NativeWind v4 proof (ISS-019)

Foundation primitives use token-backed StyleSheet and logical RN layout properties (`paddingStart`, `marginEnd`, `start`/`end`); no feature depends on NativeWind logical classes. A preview screen exercises Arabic text, start/end actions, input, option card, scrolling, font scaling, and safe-area content at phone sizes in the web export. The Android-specific development-build RTL/keyboard/focus proof is still required before any feature adopts NativeWind logical utilities. Retain StyleSheet primitives until it passes; never ship physical-side workarounds.

## Out of scope

Feature-specific sign-in redesign beyond applying shared primitives, full home/intake/guidance/player flows, persistent theme settings, app-wide localization framework beyond Arabic, illustrations/brand illustration commissioning, icon system selection, animations beyond the restrained rules, and Neon schema reconciliation.

## Verification record

- [x] Tokens, root font loading/RTL config, shared primitives, focus feedback for buttons/options/fields, preview, and component tests implemented.
- [x] Added Arabic MSA sample text and mixed Latin/numerals to the internal design-system preview and replaced the English/scaffold Home screen copy/styles with Arabic MSA and shared primitives. A development-only `/(preview)/home` route reuses the authenticated Home content without requiring a Clerk browser session; the actual Home route stays auth-gated and retains placeholder data until API integration.
- [x] Browser QA visibly verified `/(preview)/design-system` and `/(preview)/home` in the Expo web bundle. Root web document explicitly sets `lang="ar"` and `dir="rtl"`; `Text` maps logical `start`/`end` alignment to right/left because browser/RNW rendering initially placed Arabic Home copy on the physical left. The browser preview confirms right-aligned Arabic text and RTL document direction, HTTP 200 and no console/failed-request errors; screenshot: `apps/mobile/home-arabic-qa.png`. Unit coverage asserts Arabic text/font, RTL writing direction and right alignment. The user-provided app screenshot independently confirms the rendered Home text appears RTL/right-aligned. Screenshot evidence does not verify soft-keyboard handling, Android safe-area geometry or TalkBack. User confirms Clerk sign-in lands on Home.
- [ ] The wireless Android device the user reports is not discoverable by this host's `adb devices -l`; native UI QA remains blocked until ADB can see the device.
- [x] Native first-render RTL hardening: the device language was English, so React Native started at LTR and `forceRTL` only applied on a later reload. `apps/mobile/lib/rtl.ts` now reasserts `allowRTL` and `forceRTL` on non-web platforms, and the root `View` pins Yoga `direction: "rtl"` so layout is correct on the first frame. Covered by `lib/__tests__/rtl.test.ts` and the root layout style assertion.
- [x] Mobile UI tests pass (7 total, including the Arabic Home content/font/direction test); typecheck passes, and lint exits successfully with existing warnings (mostly scaffold warnings plus the theme-provider fast-refresh warning).
- [x] Interactive buttons and option cards show visible focus; text fields expose invalid accessibility state and focus/validation styling.
- [x] Expo web export succeeds and includes `/(preview)/design-system` and the development-only `/(preview)/home`.
- [x] Browser QA on `http://localhost:8083/` reproduced the user-reported crash: CSS interop threw `Cannot manually set color scheme, as dark mode is type 'media'` before mounting. Setting `darkMode: "class"` in `tailwind.config.js` resolved the crash. After restarting Expo with cleared Metro cache, the page returned HTTP 200 and rendered the sign-in screen with no console errors or warnings. Two `ERR_ABORTED` blob requests appeared during initial font loading; the page rendered normally afterward.
- [x] NativeWind class support is not depended upon by primitives. A source search found no physical-side layout properties in app presentation styles; safe-area edge enum values are the only `left`/`right` strings.
- [ ] Android development-build interaction proof (RTL geometry, actual soft keyboard, TalkBack focus, and safe area) remains unverified: `adb devices` reported no attached devices, and no Android SDK environment was available.
- [x] Root `pnpm check` passes: lint (warnings only), typecheck, package tests, and contract drift check. (After adding the Home rendering test, the mobile suite contains 7 tests; the recorded root total of 28 is the earlier run.)
- No API schema/contracts, production navigation flow, analytics, or third-party UI/monitoring SDK was added.
