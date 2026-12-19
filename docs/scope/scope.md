# Scope: همسة (Hamsah) — v1 MVP

A parent of a 3 to 5 year old describes one behavior situation through a bounded five step intake. After a safety screen, the app shows a reviewed guidance card and a placeholder story played in a locked Kid Mode. A week after watching, the parent answers a short check-in. Arabic MSA, RTL, phone first. No language model writes anything a parent or child sees at runtime in v1.

**Build approach:** Skateboard (ship the thinnest usable whole first with a placeholder story, then grow it). Fits the firm 2026-12-20 target and frozen MVP boundary.

**Workflow:** Beta (after /develop, run /check verify then /test). Project default; per feature overrides noted beside headings. Safety screening and the Parent Gate / Kid Mode carry GA tier because of children's data and safety criticality. Anything built on an unratified decision stays flagged but never blocks done.

_These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit: if you already know how to build a feature, use /develop and skip /architect. You decide when a feature is done._

## At a glance

| #   | Feature                            | Phase      | Status      |
| --- | ---------------------------------- | ---------- | ----------- |
| 1   | Stack & architecture               | Foundation | done        |
| 2   | Coding standards & tooling         | Foundation | in-progress |
| 3   | Data model                         | Foundation | in-progress |
| 4   | Design system & UI foundation      | Foundation | planned     |
| 5   | Walking skeleton                   | Skeleton   | in-progress |
| 6   | Children & home                    | Slice 1    | planned     |
| 7   | Guided intake                      | Slice 1    | planned     |
| 8   | Safety screening                   | Slice 1    | planned     |
| 9   | Guidance card                      | Slice 1    | planned     |
| 10  | Story stub, Kid Mode & Parent Gate | Slice 2    | planned     |
| 11  | Weekly check-in                    | Slice 2    | planned     |
| 12  | Settings & data export/delete      | Slice 2    | planned     |

## Foundations

### 1. Stack & architecture · done

Decide and record the stack, then scaffold a runnable project so every later slice builds on real structure. CLAUDE.md already names React Native + Expo + Hono + Neon + Drizzle + Mux + Clerk as PROPOSED; this is the place to confirm them.
**Done when:** the stack decision is recorded in a spec and the empty scaffold boots locally and passes build.

- [x] Decide the stack (spec): `/architect stack & architecture`
  - Spec: [0001](../specs/0001-stack-architecture.md)
- [x] Scaffold boot + verification
  - Completion record: [phase-01-completion](../phases/phase-01-completion.md); PR #1 (`phases/01-stack-architecture`)

### 2. Coding standards & tooling · in-progress

Capture conventions into root `AGENTS.md`, then install lint, format, pre-commit hooks and CI from the real scaffolded project. `/audit` decides and records; `/develop` installs.
**Done when:** root `AGENTS.md` reflects the real stack and lint/format/pre-commit run clean.

- [x] Capture conventions: root `AGENTS.md` written by /audit and kept in sync
- [ ] Install the remaining tooling: `/develop tooling` — pre-commit hooks + CI (lint, typecheck, test, contracts drift check)

### 3. Data model · in-progress

Core entities and relationships every feature builds on: parents, children, situations, content entries, guidance snapshots, gate challenges, check-ins. A wrong data model is the most expensive thing to redo, so this stays explicit and is never folded into another feature.
**Done when:** entities and relationships support later slices (reminders, history, export/delete) without a breaking migration.

- [ ] Design it (spec): `/architect data model`
  - Schema already drafted in `apps/api/src/db/schema` (tables, enums, relations, checks); migrations output under `apps/api/drizzle` still missing — this spec ratifies it and produces the first migration

### 4. Design system & UI foundation · needs a decision

Visual language, RTL layout primitives, and base components so the flows feel cohesive and accessible. The NativeWind v4 RTL spike (ISS-019) lands here, with a StyleSheet fallback if logical classes fail.
**Done when:** `design.md` covers type, color, spacing, components, and base components handle focus and keyboard with logical RTL props.

- [ ] Design it (spec): `/architect design system & UI foundation`

### 5. Walking skeleton · Skeleton · in-progress

A thin vertical slice wired end to end: sign in, create a child, home aggregate returns first-run state, unauthenticated gets the error contract. Proves the stack is connected before feature work.
**Done when:** sign in works; GET home returns first-run for a new user; unauthenticated requests hit the error contract.

- [ ] Design it (spec): `/architect walking skeleton`
  - Behavior plan exists: [docs/backend/phases/01-walking-skeleton.md](../backend/phases/01-walking-skeleton.md); needs a real spec before building
- [ ] Implement: `/develop walking skeleton` — next up

## Slice 1: Guided loop

### 6. Children & home · Slice 1

Child CRUD (add up to five children; sixth refused) and the home aggregate showing child chips and the current situation card.
**Done when:** a parent can add two children, a sixth is refused, and Home shows the chips and reminder card.

- [ ] Design it (spec): `/architect children & home`

### 7. Guided intake · Slice 1 · needs a decision

The bounded five step intake: child's age, optional name, behavior, situation, and what the parent tried. Guided, never free text only; the optional note is screened then discarded, never stored.
**Done when:** a parent completes all five steps and reaches the safety screen; the note is not stored or echoed.

- [ ] Design it (spec): `/architect guided intake`

### 8. Safety screening · Slice 1 · needs a decision · GA

Rule-based screen runs before guidance and story. Signs of something more serious route to the support screen and store no guidance; nothing generates for an out-of-scope situation. Children's data and safety criticality warrant GA tier.
**Done when:** a concerning answer lands on support with no guidance stored; a normal answer shows the guidance card; banned-phrase and no-fear/no-punishment/no-shaming rules apply.

- [ ] Design it (spec): `/architect safety screening`

### 9. Guidance card · Slice 1 · needs a decision

Renders before and without the story, from a snapshot written once at creation and never re-resolved. Ships with every situation: target behavior, why it happens at this age, three alternative sentences, before/after actions, reinforcement, and specialist signs.
**Done when:** every released entry passes copy lint and has a recorded human review; an unreleased entry shows the fallback screen; the card is readable before and without the story.

- [ ] Design it (spec): `/architect guidance card`

## Slice 2: Play, check-in, privacy

### 10. Story stub, Kid Mode & Parent Gate · Slice 2 · needs a decision · GA

Placeholder story asset in the safe player (no ads, no autoplay, no external suggestions). Kid Mode lock: full screen, system bars hidden, back intercepted, screen awake while playing, exits only through the Parent Gate. The Parent Gate answer is checked on the server.
**Done when:** story plays in the locked player; 3 wrong gate answers cool down 60 s; replay keeps watchedAt; guidance never waits for the story.

- [ ] Design it (spec): `/architect story stub kid mode gate`

### 11. Weekly check-in · Slice 2

A week after watching (or after creation if never watched) the parent answers what happened. Due date computed from watchedAt, else createdAt; local notifications scheduled on the device, no push server or email provider.
**Done when:** the check-in reaches the parent one week after viewing; answering it clears the reminder; changing the due date in the DB shows the reminder on Home.

- [ ] Design it (spec): `/architect weekly check-in`

### 12. Settings & data export/delete · Slice 2 · needs a decision · GA

Change settings, export the parent's data, and delete everything leaving no rows. Children's data and privacy warrant GA tier.
**Done when:** export returns the parent's rows; delete all leaves no rows for that parent; changes respect the authenticated parent's scope only.

- [ ] Design it (spec): `/architect settings export delete`

## Deferred

Out of scope for this v1 pass, kept so the plan stays honest. None of these run in v1.

- **Reminder email (FR-CHECK-04)**: only if an email provider is chosen by 2026-12-18; otherwise the Home reminder card is the only reminder.
- **Push notifications**: no push server in v1; local device notifications only.
- **Specialist slots**: feature-flagged off, rendered null.
- **Age-out archive (FR-ACC-05)**: before the first child could turn 6.

## Completion notes

Heads up: ISS-005 (support resources per region) is open — you will supply an early childhood specialist number later (investment scope only for now); until then the UI shows a neutral "talk to a pediatrician or a trusted specialist" line. ISS-017 is settled for v1: Google Play only (Android only), so Apple/StoreKit concerns are skipped and no TestFlight tracking is needed for launch.

## /scope plan · Hamsah v1 MVP

**12 features planned (1 done — Stack & architecture, PR #1; 2 in-progress — tooling and walking skeleton, 4 deferred), build approach Skateboard, workflow Beta.**
Next: `/architect walking skeleton`, then `/develop walking skeleton`.
