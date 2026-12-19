# design-system.md — همسة (Hamsah)

> Visual & Shadcn RTL guardrails. Every rule is enforceable in code review or lint.
> Audience: an exhausted parent, often at night, often one-handed, on a mid-range phone.
> Principle: **reassurance before information, information before decoration.**

---

## 0. Locale & platform

| Item | Value |
| --- | --- |
| `locale` | `ar` (Modern Standard Arabic, simplified), numerals Western (`ar-u-nu-latn`) |
| `direction` | RTL (`<html lang="ar" dir="rtl">`) |
| Primary viewport | Mobile 390 × 844 (design down to 360 wide). One-handed, thumb zone at the bottom |
| Secondary viewport | Desktop 1280; the same single column, centered, max 640 px |
| Breakpoints | Tailwind defaults (`sm` 640, `md` 768, `lg` 1024). Layout never gains a second column |
| Column width | Mobile: full width with 16 px gutters (reading column ≈ 480 px). ≥ `sm`: 640 px max |
| Stack | Next.js App Router, TypeScript, Tailwind v4, Shadcn/UI, Radix `DirectionProvider` |

---

## 1. Aesthetic Direction

| Keyword                 | Meaning in UI                                                                             | Never                                              |
| ----------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **دافئ — Warm**         | Cream paper, sand, terracotta accents, soft shadows                                       | Pure white, stark black, neon                      |
| **هادئ — Calm**         | Low contrast _between surfaces_, high contrast _for text_, slow motion (≥300 ms ease-out) | Badges that pulse, red alerts, confetti            |
| **حكائي — Storybook**   | Rounded shapes (radius 16–24px), hand-drawn feel, one illustration per screen at most     | Thumbnails grids, play-button overlays             |
| **موثوق — Trustworthy** | Plain MSA, short sentences, visible "what happens next", no hype claims                   | Medical imagery, charts, scores, "proven" language |

Anti-references: YouTube, TikTok, Netflix kids, hospital portals, gamified habit apps.

---

## 2. Color Palette (Shadcn CSS variables)

Contrast targets: body text ≥ 7:1, secondary text ≥ 4.5:1, interactive boundaries ≥ 3:1. Measured: light body 13.2:1, dark body 14.6:1.
`--border` (≈1.3:1) is decoration only: card edges and dividers. Any border that identifies a control must use `--input`.
Dark mode is **warm charcoal, never pure black** (reduces glare for night-time use beside a sleeping child).

### Light (`:root`)

| Variable                   | Hex       | Role                                             |
| -------------------------- | --------- | ------------------------------------------------ |
| `--background`             | `#FBF6EE` | Warm cream page                                  |
| `--foreground`             | `#2E2A26` | Body text (13.2:1 on background)                 |
| `--card`                   | `#FFFDF9` | Guidance Card, intake steps                      |
| `--card-foreground`        | `#2E2A26` |                                                  |
| `--popover`                | `#FFFDF9` |                                                  |
| `--popover-foreground`     | `#2E2A26` |                                                  |
| `--primary`                | `#3F6E5C` | Sage green — main actions (white text ≈5.8:1)    |
| `--primary-foreground`     | `#FFFFFF` |                                                  |
| `--secondary`              | `#F1E4D0` | Sand — secondary buttons, "Do this" surface      |
| `--secondary-foreground`   | `#4A3F33` |                                                  |
| `--accent`                 | `#F3D9C4` | Soft apricot — highlights, "Say this" surface    |
| `--accent-foreground`      | `#5A3A22` |                                                  |
| `--muted`                  | `#EFE7DA` | Quiet backgrounds                                |
| `--muted-foreground`       | `#6B6258` | Helper text (≥ 4.8:1 on every surface it sits on) |
| `--destructive`            | `#B3472F` | Clay red — delete data, "Avoid this" marker only |
| `--destructive-foreground` | `#FFFFFF` |                                                  |
| `--border`                 | `#E3D8C6` |                                                  |
| `--input`                  | `#8A7F6B` | Control boundaries: inputs, unselected option cards, toggles (≥ 3.1:1 on all surfaces) |
| `--ring`                   | `#3F6E5C` | Focus ring (2px + 2px offset)                    |
| `--radius`                 | `1rem`    | Base radius                                      |

### Dark (`.dark`)

| Variable                   | Hex       |
| -------------------------- | --------- |
| `--background`             | `#1B1A17` |
| `--foreground`             | `#F1EADF` |
| `--card`                   | `#25231F` |
| `--card-foreground`        | `#F1EADF` |
| `--popover`                | `#25231F` |
| `--popover-foreground`     | `#F1EADF` |
| `--primary`                | `#8FC3AC` |
| `--primary-foreground`     | `#12231C` |
| `--secondary`              | `#332E27` |
| `--secondary-foreground`   | `#EADFCC` |
| `--accent`                 | `#3B2F27` |
| `--accent-foreground`      | `#F4D9BF` |
| `--muted`                  | `#2D2A25` |
| `--muted-foreground`       | `#B5AA9B` |
| `--destructive`            | `#E8806A` |
| `--destructive-foreground` | `#2A0F08` |
| `--border`                 | `#3A362F` |
| `--input`                  | `#867E6D` |
| `--ring`                   | `#8FC3AC` |

### Semantic usage of the three Guidance Card colors

- **قل هذا (Say this)** → `bg-accent text-accent-foreground`
- **افعل هذا (Do this)** → `bg-secondary text-secondary-foreground`
- **تجنّب هذا (Avoid this)** → `bg-card border border-destructive/40` with a small `--destructive` marker. _Never_ a full red fill — this is guidance, not a warning.

Kid Mode canvas: **always the dark variant** (warm charcoal, dimmed, bedtime-safe), regardless of system theme or the parent's theme setting.

---

## 3. Typography (Arabic RTL first)

```ts
// app/fonts.ts
import { IBM_Plex_Sans_Arabic, Baloo_Bhaijaan_2 } from "next/font/google";

export const body = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const display = Baloo_Bhaijaan_2({
  subsets: ["arabic", "latin"],
  weight: ["500", "700"],
  variable: "--font-display",
  display: "swap",
});
```

```html
<html lang="ar" dir="rtl"></html>
```

| Token        | Font                 | Size (rem / px) | Line-height | Weight | Use                                      |
| ------------ | -------------------- | --------------- | ----------- | ------ | ---------------------------------------- |
| `display-lg` | Baloo Bhaijaan 2     | 2.25 / 36       | 1.5         | 700    | Home greeting, story title               |
| `display-md` | Baloo Bhaijaan 2     | 1.75 / 28       | 1.55        | 700    | Screen titles                            |
| `heading`    | IBM Plex Sans Arabic | 1.375 / 22      | 1.7         | 600    | Card section titles                      |
| `body-lg`    | IBM Plex Sans Arabic | 1.1875 / 19     | 1.95        | 400    | **Guidance Card text** (primary reading) |
| `body`       | IBM Plex Sans Arabic | 1.0625 / 17     | 1.9         | 400    | Default body                             |
| `caption`    | IBM Plex Sans Arabic | 0.9375 / 15     | 1.8         | 400    | Helper text (never below 15px)           |
| `button`     | IBM Plex Sans Arabic | 1.0625 / 17     | 1.5         | 600    | All buttons                              |

Rules

- **Arabic line-height floor is 1.8** for any multi-line text (diacritics and tall letterforms need room). Never use Tailwind's default `leading-normal`.
- **No letter-spacing** (`tracking-*` forbidden on Arabic — it breaks letter joining).
- **No italics, no uppercase transforms, no faux bold.** Emphasis = weight 600 or color.
- **Max line length:** prose `max-w-[60ch]`; Guidance Card lines `max-w-[42ch]`; story captions `max-w-[34ch]`.
- **Diacritics (تشكيل):** only on words with real ambiguity in story voiceover captions; never on UI chrome.
- **Numerals:** Western digits (`ar-u-nu-latn`) for ages/timers to avoid regional ambiguity. One formatting helper: `formatNumber(n)`.
- Minimum tap target **48×48px**, minimum spacing between tap targets **8px**.

### Logical-property rules (strict)

| Allowed                                                     | Forbidden                                         |
| ----------------------------------------------------------- | ------------------------------------------------- |
| `ms-*` `me-*` `ps-*` `pe-*`                                 | `ml-*` `mr-*` `pl-*` `pr-*`                       |
| `text-start` `text-end`                                     | `text-left` `text-right`                          |
| `start-*` `end-*`                                           | `left-*` `right-*`                                |
| `border-s` `border-e` `rounded-s-*` `rounded-e-*`           | `border-l` `border-r` `rounded-l-*` `rounded-r-*` |
| `float-start` `float-end`                                   | `float-left` `float-right`                        |
| `gap-*`, `space-x-*` + `rtl:space-x-reverse` (prefer `gap`) | bare `space-x-*`                                  |

- Directional icons (chevrons, arrows, "back"): `rtl:-scale-x-100`. Non-directional icons (check, heart) never flip. The play icon keeps the media-standard orientation (pointing right) and is **not** flipped, because it denotes time direction, not reading direction.
- Progress and sliders fill **from the right** (`dir="rtl"` on Radix `DirectionProvider`).
- Lint: ESLint `no-restricted-syntax` / Tailwind plugin rule blocks the forbidden column above in CI.
- Mixed content (Latin brand names, numbers) wrapped in `<bdi>`; never hard-code `&rlm;` in strings.
- Shadcn components that use physical sides (`Sheet side="left|right"`, `Drawer`, `DropdownMenu` align) are wrapped in project components that translate `"start" | "end"` → physical side via `dir`.

### Motion

- Default 300 ms `ease-out`; story motion = slow parallax ≤ 8px, max 0.15 scale pan.
- `prefers-reduced-motion`: disable parallax, keep cross-fades only.
- No bounce, shake, or attention-seeking loops. No sound effects outside story audio.

---

## 4. Non-Negotiable Platform & UX Rules

### Rule 1 — The Anti-Tube Sanctuary

The product has **no browsing surface for video**. There is at most **one story visible at a time** (the one prepared for this parent's situation). Banned everywhere: grids or carousels of videos, thumbnails-as-navigation, view counts, likes, comments, shares, autoplay, "up next", related/recommended, trending, search-for-videos, streaks, scores, milestones. Navigation is **a single-column journey**: Home is the only root; Settings and Help live together in one end-side Sheet; the child shelf and a situation are drill-down pages, never top-level destinations. A PR that adds any list of ≥2 video items fails review.

### Rule 2 — Guidance Before Video

The parent always sees the **Guidance Card (قل هذا / افعل هذا / تجنّب هذا) first**, usable immediately — even if the story is still rendering or the network is down (the guidance snapshot is cached on the device after first load). The story is positioned as _a tool for the conversation after_, never as the intervention itself. The Play button for the child is never above the Guidance Card in visual or reading order, and the story's closing screen always returns to a **parent–child prompt**, not to another video.

### Rule 3 — Guided Intake Boundaries

Intake is **structured and bounded**: age (3 / 4 / 5), optional first name (≤ 20 chars, display only), child gender (boy / girl, used only for Arabic grammatical agreement, never shown as a profile field), one trigger context of four (play, food, sleep, transition) and one behavior from that context's fixed list, and "what you've tried" from a fixed multi-select (+ optional ≤ 140-char note that is **screened before use and never fed into a prompt unreviewed**). Max **5 steps**, one decision per screen, always a visible "back", progress shown as steps (not percentage). Safety screening runs on _selected options and the note_ before any generation; any hit routes to the Safety Redirect screen — not to an error toast. No diagnosis vocabulary appears in options, copy, or output (no ADHD, autism, disorder, "tantrum disorder", etc.).

### Rule 4 — Locked Kid Mode with Parent Gate

The child never has an account, credentials, profile picture, or settings. "Kid Mode" is a **full-screen locked state** of the parent's session: no system navigation affordances in-app, no external links, no text inputs. Exit is only through a **Parent Gate** (adult-level Arabic reading puzzle, e.g. "اضغط على الرقم ثلاثة وعشرين" among 6 number-words, + a 3-second press-and-hold alternative for accessibility). Gate attempts are rate-limited (3 fails → 60 s cooldown). Playback ends on a calm end-card; the player **never** auto-continues.

---

## 5. Shadcn/UI Component Mapping

| Platform feature                    | Shadcn primitive                                       | Notes                                   |
| ----------------------------------- | ------------------------------------------------------ | --------------------------------------- |
| Intake step container               | `Card` + `Progress` (step-based, `value = step/5*100`) | One decision per step                   |
| Age / situation / trigger selection | `RadioGroup` (large 64px+ card-style items)            | Whole card is the hit area              |
| "What you've tried"                 | `ToggleGroup` (multiple) or checkbox-cards             | Fixed options only                      |
| Optional name / note                | `Input` / `Textarea` + `Collapsible` ("إضافة تفاصيل")  | Collapsed by default; char counter      |
| Guidance Card                       | `Card` with three semantic blocks (Say / Do / Avoid)   | See color mapping §2                    |
| Guidance detail ("لماذا ينجح هذا؟") | `Collapsible`                                          | Short rationale, no citations-as-proof  |
| Situation tag, story status         | `Badge` (`variant="secondary"`)                        | Status: يُجهَّز / جاهزة. Never a count  |
| Story prep status                   | `Progress` (indeterminate) + text                      | Guidance remains usable meanwhile       |
| Start Kid Mode confirmation         | `Drawer` (bottom, mobile)                              | "سلّم الهاتف لطفلك؟"                    |
| Parent Gate                         | `Dialog` → custom `ParentGateDialog`                   | Focus trapped; no outside-click dismiss |
| Exit Kid Mode early                 | `AlertDialog`                                          | Destructive-neutral styling             |
| Delete data / reset child profile   | `AlertDialog` (`destructive`)                          | Requires parent gate                    |
| Settings, help, privacy             | `Sheet` (`side="end"`)                                 | Via RTL wrapper                         |
| 3-tap check-in                      | `RadioGroup` ×3 (one per step) inside `Card`           | Auto-advance on tap                     |
| Safety redirect                     | `Card` + `Alert` (neutral tone)                        | Never red                               |
| Toasts                              | `Sonner`, **errors only**, 5 s                         | No success confetti                     |
| Loading                             | `Skeleton` (see §8)                                    | Never a spinner over guidance           |

### Custom platform primitives

`MuxSanctuaryPlayer`, `ParentGateDialog`, `GuidanceCard`, `IntakeStepShell`, `StoryPrepStatus`, `CheckInStep`, `SafetyRedirectCard`, `RtlSheet`.

### Future specialist-support extension slots

Reserved, **feature-flagged off in v1**, rendered as `null`. No UI placeholder, no "coming soon" teaser.

| Slot                                            | Mounts in                    | Intended primitive |
| ----------------------------------------------- | ---------------------------- | ------------------ |
| `<SpecialistSlot name="home.consult-entry" />`  | Home, under active situation | `Card`             |
| `<SpecialistSlot name="guidance.escalation" />` | Guidance Card footer         | `Collapsible`      |
| `<SpecialistSlot name="checkin.followup" />`    | After "harder / same" result | `Sheet`            |
| `<SpecialistSlot name="safety.handoff" />`      | Safety Redirect              | `Card` + `Dialog`  |
| `<SpecialistSlot name="settings.care-team" />`  | Settings                     | `Sheet` section    |

Contract: slots receive only `{ situationId, childAgeBand, locale }` — **never** the free-text note, the child's name, or story content without explicit parent consent.

---

## 6. Content & Claims Guardrails (applies to all copy)

- Plain Modern Standard Arabic, ≤ 14 words per sentence, second person addressing the parent (أنتَ/أنتِ neutral phrasing preferred: «جرّب…»).
- Banned phrases: "مثبت علميًا", "علاج", "تشخيص", "اضطراب", "يضمن", "في أيام قليلة".
- Required framing on Guidance: «طرق تربوية إيجابية معروفة — وليست بديلًا عن المختص». It must itself pass the banned-phrase list. The banned list applies to every user-facing string and is enforced by a copy lint; it is quoted here only as a rule.
- Non-violent only: no shaming, threats, bribes-as-default, or time-out-as-punishment in any template.

## 7. Accessibility Baseline

WCAG 2.2 AA; focus-visible on all controls; screen-reader labels in Arabic; story captions always on; audio never required to complete a parent task; all touch targets ≥ 48px; text scales to 200% without horizontal scroll.

## 8. Shape, spacing, elevation & global states

- **Radius scale:** controls 12 px, cards 20 px, dialogs and drawers 24 px, chips full pill. `--radius: 1rem` is the base.
- **Spacing rhythm:** 4 px base; 8 between tap targets, 16 inside cards, 24 between cards, 32 between screen sections.
- **Elevation:** one soft shadow only, `0 4px 24px rgb(46 42 38 / 0.08)`; dark mode uses a border instead of a shadow. No layered shadows.
- **Loading:** `Skeleton` blocks in `--muted`, no shimmer faster than 1.5 s, motion removed under `prefers-reduced-motion`. Guidance text is never skeletonised once the snapshot exists.
- **Empty:** one sentence in plain MSA, one primary action, optional single illustration. No sad faces.
- **Error:** neutral `Alert` inside the card that failed, with a "حاول مرة أخرى" button. A `Sonner` toast only for failures the parent cannot see inline. Never red fills; copy never blames.
- **Offline:** guidance from the cached snapshot stays readable; actions that need the network show the inline error state.

## Appendix A — `globals.css` token block

```css
:root {
  --background: #FBF6EE; --foreground: #2E2A26;
  --card: #FFFDF9; --card-foreground: #2E2A26;
  --popover: #FFFDF9; --popover-foreground: #2E2A26;
  --primary: #3F6E5C; --primary-foreground: #FFFFFF;
  --secondary: #F1E4D0; --secondary-foreground: #4A3F33;
  --accent: #F3D9C4; --accent-foreground: #5A3A22;
  --muted: #EFE7DA; --muted-foreground: #6B6258;
  --destructive: #B3472F; --destructive-foreground: #FFFFFF;
  --border: #E3D8C6; --input: #8A7F6B; --ring: #3F6E5C;
  --radius: 1rem;
}
.dark {
  --background: #1B1A17; --foreground: #F1EADF;
  --card: #25231F; --card-foreground: #F1EADF;
  --popover: #25231F; --popover-foreground: #F1EADF;
  --primary: #8FC3AC; --primary-foreground: #12231C;
  --secondary: #332E27; --secondary-foreground: #EADFCC;
  --accent: #3B2F27; --accent-foreground: #F4D9BF;
  --muted: #2D2A25; --muted-foreground: #B5AA9B;
  --destructive: #E8806A; --destructive-foreground: #2A0F08;
  --border: #3A362F; --input: #867E6D; --ring: #8FC3AC;
}
```

## 9. v2 additions (Proposed, 2026-12-16)

These extend the rules above. Where a v1 rule is relaxed, it says so. Native equivalents apply as in `CLAUDE.md`.

### Chat intake (screen 03c)
- **Relaxes Rule 3 only in form:** the five bounded decisions remain, but they can be collected in a chat of at most 6 assistant questions. A visible "استخدم الخطوات" switch to the five-step intake is always present. Safety screening, the age 3–5 bound, no diagnosis vocabulary and the confirm step all still apply.
- **Assistant questions are fixed copy** from the i18n module, never generated text. Assistant bubbles sit at the start edge on `--secondary`, parent bubbles at the end edge on `--accent`. No avatar photo, no name for the assistant beyond the product mark.
- **Calm rules:** no pulsing typing dots; use a static "لحظة…" line while waiting. New messages cross-fade in 300 ms; no auto-scroll bounce.
- **Composer:** one multi-line field, 48 dp minimum, 280-character cap with a counter, a send button, and no attachments or voice recording (the keyboard's own dictation is enough). Under it, always: «لا نحفظ نص المحادثة».
- **Quick replies** are option cards (min 56 dp) shown under the question when the options are few, so a parent can answer with one tap.
- **Confirm card:** the existing review summary pattern: plain lines, one primary button "نعم، هذا صحيح", one secondary "تعديل". Edit opens the matching step in the five-step screen, never a free-text correction.
- **Unsure or provider down:** one calm line and the five-step screen. Never an error toast.

### Story preparation and personalization (screen 04)
- Story prep shows plain stages, never a percentage: «نكتب الحكاية» · «نجهّز المشاهد» · «نسجّل الصوت» · «نجمع الحكاية», with an indeterminate progress bar. The guidance card stays readable above it.
- Character choice is optional and collapsed ("تغيير الشخصية"): at most 4 static portraits, one decision, a default already chosen. These portraits are not videos and never lead to playback, so Rule 1 holds.
- Retry is available once; after that the library or placeholder story is attached. Never a "generate another" button.

### Audio-only mode (screens 04 and 05)
- The hand-over drawer offers two choices: «فيديو» and «صوت فقط». Audio-only shows one calm illustration, large captions and a single play/pause; the screen may dim and playback continues with the screen locked. It still ends on the parent–child prompt and never continues on its own. Exit still goes through the Parent Gate.
- Reason: answers the project doc's screen-time worry without a new feature surface.

### Sharing with the other parent (v2.1)
- Wording is neutral: «الوالد الآخر». No parent gender anywhere. The invited parent sees the same situations for the shared child, read-only for guidance and able to answer a check-in. No chat between parents, no activity feed.

### Guidance card to print or send (v2.1)
- A one-page, high-contrast version of the card (light theme, no illustration), without the child's name by default, produced on the device. No watermark of a product claim.

### New component mapping
| Feature | Primitive | Notes |
| --- | --- | --- |
| Chat list | virtualized list | Assistant at start edge, parent at end edge; live region announces new assistant text |
| Composer | `Textarea` + `Button` | 280 cap, counter, no attachments |
| Quick replies | `RadioGroup` option cards | One tap sends |
| Confirm card | `Card` | Reuses the review summary pattern |
| Story stages | `Progress` (indeterminate) + text list | No percentage |
| Character pick | `RadioGroup` (4 static portraits) | Collapsed by default |
| Playback mode choice | bottom sheet | Two large buttons |
