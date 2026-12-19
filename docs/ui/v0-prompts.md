# v0-prompts.md — همسة (Hamsah)

UI-only build prompts (stage 4), filled from `screens-manifest.json` v2.1.0. Run **4A first**, check that the shell renders, then 4B per screen in order.
Attach to 4A: `design-system.md`, `types.ts`, `anchor.png`, the anchor HTML. Attach to each 4B: `screens/<id>.png`, `screens/<id>.html`.
Sign-in and sign-up are Clerk components themed with the tokens; they do not get a v0 prompt.

Prefer `docs`-level order: 05 and the parent gate last, since they carry the most interaction.

---

## Prompt 4A — Foundation (once)

```
You are building the UI layer only of a Next.js (App Router) + TypeScript + Tailwind + Shadcn/UI app.

Context: همسة (Hamsah), an Arabic guided tool giving a parent of a 3 to 5 year old a short guidance card and a calm story for one behavior situation. Interface language: Arabic (Modern Standard, simplified). Direction: RTL. Primary viewport: mobile 390 px, single column up to 640 px on desktop.

Do these things and nothing else:
1. Apply the tokens from design-system.md Appendix A: put the :root and .dark variable blocks in app/globals.css, configure IBM_Plex_Sans_Arabic and Baloo_Bhaijaan_2 with next/font exactly as in section 3, and set <html lang="ar" dir="rtl">. Wrap the app in Radix DirectionProvider dir="rtl".
2. Place types.ts at types/index.ts unchanged.
3. Build the shared app shell from the anchor image and HTML (page container, bottom action area, global loading/empty/error components per design-system.md section 8) as components/shell/*. Match the anchor visually.
4. Build the project RTL wrappers: RtlSheet (translates "start" | "end" to the physical side through dir) and an RtlDrawer, as components/shell/*.
5. Create the folder convention for every screen:
   - components/<screen-id>/<entity>.tsx (one component per view_dto entity, props typed from types/index.ts)
   - components/<screen-id>/<screen-id>-screen.tsx (composes the entities; accepts `data` and `state`)
   - mocks/<screen-id>.ts (typed mock data)
   - app/<route>/page.tsx (imports the mock and renders the screen)
6. Put every user-facing string in lib/i18n/ar.ts as a typed object and import it; no inline Arabic in components. Labels for enum ids (contexts, behaviors, reactions, safety signals) live there.

Hard constraints: no backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic. Semantic Tailwind color classes only, never raw hex or arbitrary color values. Logical properties only (ms-, me-, ps-, pe-, start-, end-, text-start, text-end, border-s, border-e); never left/right variants. Minimum tap target 48px with 8px spacing. Mirror directional icons with rtl:-scale-x-100 but never the play icon. No tracking-* utilities, no italics, no leading-normal; Arabic multi-line text line-height at least 1.8. Only Shadcn components listed in design-system.md section 5.

Output only the files listed above, and a one-paragraph summary.
```

---

## Prompt 4B — 01-home: Home (الرئيسية)

Attach: `screens/01-home.png`, `screens/01-home.html`.

```
Build screen 01-home ("Home", route /parent) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the spec: Single centered column (max ~480px mobile, ~640px desktop), dir=rtl. Top: greeting + one illustration. Child switcher as horizontal chips (first name + age) at the start edge. Main: ONE primary card — the most recent active situation, or the start card if none, or the first-run 'add your first child' card. Below: check-in reminder card only when due; then a short 'previous situations' preview (max 3 text rows, link to library). Utility icons (settings, help) at the end edge. No sidebar, no grid, no thumbnails.

Data contract (view_dto, already defined in types/index.ts):
{
  "entities": [
    {
      "name": "ChildSwitcher",
      "fields": [
        {
          "name": "children",
          "type": "Array<{ childId: string; firstName: string; ageBand: 3 | 4 | 5 }>"
        },
        {
          "name": "selectedChildId",
          "type": "string"
        }
      ],
      "actions": [
        "selectChild",
        "addChild"
      ]
    },
    {
      "name": "ActiveSituationCard",
      "fields": [
        {
          "name": "conversationId",
          "type": "string"
        },
        {
          "name": "childFirstName",
          "type": "string"
        },
        {
          "name": "triggerContext",
          "type": "TriggerContext"
        },
        {
          "name": "behaviorType",
          "type": "BehaviorType"
        },
        {
          "name": "state",
          "type": "ConversationState"
        },
        {
          "name": "storyStatus",
          "type": "'queued' | 'rendering' | 'ready' | 'failed'"
        },
        {
          "name": "createdAt",
          "type": "ISODateString"
        }
      ],
      "actions": [
        "openSituation"
      ]
    },
    {
      "name": "CheckInReminderCard",
      "fields": [
        {
          "name": "conversationId",
          "type": "string"
        },
        {
          "name": "childFirstName",
          "type": "string"
        },
        {
          "name": "dueAt",
          "type": "ISODateString"
        }
      ],
      "actions": [
        "openCheckIn",
        "snoozeOneDay"
      ]
    },
    {
      "name": "StartCard",
      "fields": [
        {
          "name": "selectedChildFirstName",
          "type": "string"
        },
        {
          "name": "supportedContexts",
          "type": "TriggerContext[]"
        }
      ],
      "actions": [
        "beginIntake"
      ]
    },
    {
      "name": "FirstRunCard",
      "fields": [
        {
          "name": "scopeNotice",
          "type": "string"
        },
        {
          "name": "hasChildren",
          "type": "boolean"
        }
      ],
      "actions": [
        "addFirstChild"
      ]
    },
    {
      "name": "RecentSituationRow",
      "fields": [
        {
          "name": "conversationId",
          "type": "string"
        },
        {
          "name": "label",
          "type": "string"
        },
        {
          "name": "createdAt",
          "type": "ISODateString"
        }
      ],
      "actions": [
        "openSituation",
        "openLibrary"
      ]
    }
  ]
}

Build:
1. One component per entity in view_dto, in components/01-home/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op), using the callback types from types/index.ts.
2. components/01-home/01-home-screen.tsx composing them. It accepts { data, state } where state is one of: default, loading, first_run, no_active_situation, checkin_due, error. Render a Skeleton for loading, the shared empty component for empty, and the shared error component for error.
3. mocks/01-home.ts exporting realistic mock data typed against types/index.ts: one fixture for default and one per other state. Write the copy in simplified Modern Standard Arabic, at most 14 words per sentence, with believable names, dates (Western numerals) and lengths, including one long and one short label to expose truncation. Never use these words in copy: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة.
4. The route page imports the default mock and renders the screen. Navigation targets (03-guided-intake, 04-situation-view, 06-one-week-checkin, 02-child-library, overlay:child-editor, overlay:settings-privacy) are plain links, nothing more.

Forbidden fields (anti_fields): adSlot, autoplayNext, behaviorQualityScore, childAvatarPhoto, childLoginCredentials, clinicalDiagnosis, commentCount, continueWatchingRail, freeTextPromptToModel, improvementPercentage, languageModelOutputShownToParent, likeCount, milestoneProgress, parentGender, peerComparison, recommendedSituations, recommendedVideos, scientificProofClaim, searchQuery, shareCount, specialistList, storyThumbnail, streakCount, totalSituationsCount, trendingTopics, upNextQueue, viewCount, watchTimeTotal. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Logical properties only. Components must be reusable with real data later without modification.

Output only the files above.
```

## Prompt 4B — 02-child-library: Child Situation Library (مواقف {childName})

Attach: `screens/02-child-library.png`, `screens/02-child-library.html`.

```
Build screen 02-child-library ("Child Situation Library", route /parent/children/[childId]) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the spec: Single column, text-first shelf. Header with child's first name + age and an edit icon. A vertical list of situation rows (context + behavior label, date, one status badge), newest first, paginated 10 at a time with a plain 'عرض المزيد' button. Persistent 'موقف جديد' primary button at the bottom end edge. No grid, no thumbnails, no sorting by popularity.

Data contract (view_dto, already defined in types/index.ts):
{
  "entities": [
    {
      "name": "ChildHeader",
      "fields": [
        {
          "name": "childId",
          "type": "string"
        },
        {
          "name": "firstName",
          "type": "string"
        },
        {
          "name": "ageBand",
          "type": "3 | 4 | 5"
        }
      ],
      "actions": [
        "editChild"
      ]
    },
    {
      "name": "SituationRow",
      "fields": [
        {
          "name": "conversationId",
          "type": "string"
        },
        {
          "name": "triggerContext",
          "type": "TriggerContext"
        },
        {
          "name": "behaviorType",
          "type": "BehaviorType"
        },
        {
          "name": "createdAt",
          "type": "ISODateString"
        },
        {
          "name": "state",
          "type": "ConversationState"
        },
        {
          "name": "needsCheckIn",
          "type": "boolean"
        }
      ],
      "actions": [
        "openSituation"
      ]
    },
    {
      "name": "Pagination",
      "fields": [
        {
          "name": "nextCursor",
          "type": "string | null"
        }
      ],
      "actions": [
        "loadMore"
      ]
    }
  ]
}

Build:
1. One component per entity in view_dto, in components/02-child-library/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op), using the callback types from types/index.ts.
2. components/02-child-library/02-child-library-screen.tsx composing them. It accepts { data, state } where state is one of: default, loading, empty, error, loading_more. Render a Skeleton for loading, the shared empty component for empty, and the shared error component for error.
3. mocks/02-child-library.ts exporting realistic mock data typed against types/index.ts: one fixture for default and one per other state. Write the copy in simplified Modern Standard Arabic, at most 14 words per sentence, with believable names, dates (Western numerals) and lengths, including one long and one short label to expose truncation. Never use these words in copy: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة.
4. The route page imports the default mock and renders the screen. Navigation targets (04-situation-view, 03-guided-intake, overlay:child-editor) are plain links, nothing more.

Forbidden fields (anti_fields): adSlot, autoplayNext, behaviorQualityScore, childAvatarPhoto, childLoginCredentials, clinicalDiagnosis, commentCount, freeTextPromptToModel, improvementPercentage, languageModelOutputShownToParent, lastWatchedAt, likeCount, milestoneProgress, outcomeTrendChart, parentGender, peerComparison, recommendedNext, recommendedVideos, scientificProofClaim, searchQuery, shareCount, sortByPopularity, storyThumbnail, streakCount, totalSituationsCount, upNextQueue, videoDuration, viewCount, watchProgress. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Logical properties only. Components must be reusable with real data later without modification.

Output only the files above.
```

## Prompt 4B — 03-guided-intake: Guided Intake (موقف جديد)

Attach: `screens/03-guided-intake.png`, `screens/03-guided-intake.html`.

```
Build screen 03-guided-intake ("Guided Intake", route /parent/children/[childId]/new) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the spec: Full-screen single-column wizard (IntakeStepShell). Step dots at the top start edge; one question per step in a large Card with RadioGroup/ToggleGroup option cards (min 64px); sticky bottom bar with 'التالي' at the end edge and 'رجوع' at the start edge. Steps: (1) context + confirm child's age inline, (2) behavior (list filtered by context), (3) what you did (multi-select reactions), (4) safety check (multi-select signals), (5) optional note (collapsed) + review summary + submit. On submit, a calm 'preparing' interstitial (<2s) then route to the situation view or the safety screen.

Data contract (view_dto, already defined in types/index.ts):
{
  "entities": [
    {
      "name": "IntakeStepState",
      "fields": [
        {
          "name": "stepIndex",
          "type": "1 | 2 | 3 | 4 | 5"
        },
        {
          "name": "totalSteps",
          "type": "5"
        },
        {
          "name": "canGoBack",
          "type": "boolean"
        },
        {
          "name": "validationError",
          "type": "string | null"
        }
      ],
      "actions": [
        "next",
        "back",
        "saveDraft"
      ]
    },
    {
      "name": "IntakeDraft",
      "fields": [
        {
          "name": "childId",
          "type": "string"
        },
        {
          "name": "ageAtSituation",
          "type": "3 | 4 | 5"
        },
        {
          "name": "triggerContext",
          "type": "TriggerContext"
        },
        {
          "name": "behaviorType",
          "type": "BehaviorType (must belong to triggerContext)"
        },
        {
          "name": "parentReactions",
          "type": "ParentReaction[] (min 1; 'nothing_yet' is exclusive)"
        },
        {
          "name": "safetySignals",
          "type": "SafetySignal[] (min 1; 'none' is exclusive)"
        },
        {
          "name": "optionalNote",
          "type": "string (max 140) | null"
        }
      ],
      "actions": [
        "selectContext",
        "selectBehavior",
        "toggleReaction",
        "toggleSafetySignal",
        "expandNote",
        "submitIntake"
      ]
    },
    {
      "name": "AgeConfirmChip",
      "fields": [
        {
          "name": "ageYears",
          "type": "3 | 4 | 5"
        },
        {
          "name": "outOfScope",
          "type": "boolean"
        }
      ],
      "actions": [
        "confirmAge",
        "editChild"
      ]
    },
    {
      "name": "ReviewSummary",
      "fields": [
        {
          "name": "lines",
          "type": "Array<{ label: string; value: string }>"
        },
        {
          "name": "scopeNotice",
          "type": "string"
        }
      ],
      "actions": [
        "editStep",
        "submitIntake"
      ]
    }
  ]
}

Build:
1. One component per entity in view_dto, in components/03-guided-intake/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op), using the callback types from types/index.ts.
2. components/03-guided-intake/03-guided-intake-screen.tsx composing them. It accepts { data, state } where state is one of: default, validation_error, submitting, error. Render a Skeleton for loading, the shared empty component for empty, and the shared error component for error.
3. mocks/03-guided-intake.ts exporting realistic mock data typed against types/index.ts: one fixture for default and one per other state. Write the copy in simplified Modern Standard Arabic, at most 14 words per sentence, with believable names, dates (Western numerals) and lengths, including one long and one short label to expose truncation. Never use these words in copy: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة.
4. The route page imports the default mock and renders the screen. Navigation targets (04-situation-view, 07-safety-and-fallback) are plain links, nothing more.

Forbidden fields (anti_fields): adSlot, autoplayNext, behaviorQualityScore, behavioralFunction, childAvatarPhoto, childDateOfBirth, childLoginCredentials, childPhoto, childSurname, clinicalDiagnosis, commentCount, diagnosisHistory, familyIncome, freeTextPrompt, freeTextPromptToModel, healthConditionSelect, improvementPercentage, languageModelOutputShownToParent, likeCount, medicationList, milestoneProgress, parentGender, parentGoalScore, peerComparison, recommendedVideos, scientificProofClaim, severityScore, shareCount, streakCount, upNextQueue, uploadedFiles, viewCount. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Logical properties only. Components must be reusable with real data later without modification.

Output only the files above.
```

## Prompt 4B — 04-situation-view: Situation (Parent View) (الموقف)

Attach: `screens/04-situation-view.png`, `screens/04-situation-view.html`.

```
Build screen 04-situation-view ("Situation (Parent View)", route /parent/children/[childId]/situations/[conversationId]) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the spec: Single column. Fixed visual and DOM order: (1) GuidanceCard (empathy header, then قل هذا / افعل هذا / تجنّب هذا), (2) optional SupportNote when supportSuggestion=true, (3) collapsed 'لماذا؟' rationale, (4) StoryPrepStatus card (states: preparing / ready / failed-with-retry), (5) primary CTA 'سلّم الهاتف لطفلك' enabled only when story ready, opening a bottom Drawer confirmation, (6) after story: 'بعد الحكاية' conversation prompt card and check-in status line. The story CTA never precedes the card.

Data contract (view_dto, already defined in types/index.ts):
{
  "entities": [
    {
      "name": "GuidanceCard",
      "fields": [
        {
          "name": "templateKey",
          "type": "string"
        },
        {
          "name": "templateVersion",
          "type": "number"
        },
        {
          "name": "empathyHeader",
          "type": "string"
        },
        {
          "name": "whyAtThisAge",
          "type": "string (why this behavior happens at this age; shown in the collapsed 'لماذا؟')"
        },
        {
          "name": "sayThis",
          "type": "string[] (exactly 3 alternative sentences, child-gender-agreed)"
        },
        {
          "name": "doThis",
          "type": "{ before: string; after: string; reinforce: string } (parent-gender-neutral)"
        },
        {
          "name": "avoidThis",
          "type": "string"
        },
        {
          "name": "pivot",
          "type": "string"
        },
        {
          "name": "whenToSeekSupport",
          "type": "string (signs that call for a specialist)"
        },
        {
          "name": "framingDisclaimer",
          "type": "string"
        }
      ],
      "actions": [
        "expandWhy",
        "copyToClipboard"
      ]
    },
    {
      "name": "SupportNote",
      "fields": [
        {
          "name": "visible",
          "type": "boolean (= supportSuggestion)"
        },
        {
          "name": "message",
          "type": "string (template, non-shaming)"
        },
        {
          "name": "resources",
          "type": "Array<{ label: string; contactType: 'phone' | 'web'; value: string; regionCode: string }>"
        }
      ],
      "actions": [
        "openResource",
        "dismissNote"
      ]
    },
    {
      "name": "StoryPrepStatus",
      "fields": [
        {
          "name": "storyStatus",
          "type": "'queued' | 'rendering' | 'ready' | 'failed'"
        },
        {
          "name": "durationSeconds",
          "type": "number | null (120–240)"
        },
        {
          "name": "muxPlaybackId",
          "type": "string | null"
        }
      ],
      "actions": [
        "retryStory",
        "startKidMode"
      ]
    },
    {
      "name": "KidModeConfirmDrawer",
      "fields": [
        {
          "name": "childFirstName",
          "type": "string"
        },
        {
          "name": "reminderText",
          "type": "string"
        }
      ],
      "actions": [
        "confirmStart",
        "cancel"
      ]
    },
    {
      "name": "AfterStoryPrompt",
      "fields": [
        {
          "name": "visible",
          "type": "boolean (= state in story_watched | checkin_due | closed)"
        },
        {
          "name": "promptText",
          "type": "string (template, MSA)"
        }
      ],
      "actions": []
    },
    {
      "name": "CheckInStatusLine",
      "fields": [
        {
          "name": "dueAt",
          "type": "ISODateString"
        },
        {
          "name": "isDue",
          "type": "boolean"
        },
        {
          "name": "completedAt",
          "type": "ISODateString | null"
        }
      ],
      "actions": [
        "openCheckIn"
      ]
    }
  ]
}

Build:
1. One component per entity in view_dto, in components/04-situation-view/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op), using the callback types from types/index.ts.
2. components/04-situation-view/04-situation-view-screen.tsx composing them. It accepts { data, state } where state is one of: guidance_ready, story_rendering, story_ready, story_failed, story_watched, checkin_due, closed, loading, offline_cached. Render a Skeleton for loading, the shared empty component for empty, and the shared error component for error.
3. mocks/04-situation-view.ts exporting realistic mock data typed against types/index.ts: one fixture for default and one per other state. Write the copy in simplified Modern Standard Arabic, at most 14 words per sentence, with believable names, dates (Western numerals) and lengths, including one long and one short label to expose truncation. Never use these words in copy: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة.
4. The route page imports the default mock and renders the screen. Navigation targets (05-kid-mode-player, 06-one-week-checkin, 01-home) are plain links, nothing more.

Forbidden fields (anti_fields): adSlot, autoplayNext, behaviorQualityScore, behavioralFunction, childAvatarPhoto, childLoginCredentials, clinicalDiagnosis, commentCount, effectivenessPercentage, expertRatingScore, freeTextPromptToModel, improvementPercentage, languageModelOutputShownToParent, likeCount, milestoneProgress, parentGender, peerComparison, punishmentOrThreatSuggestion, reResolvedGuidance, recommendedVideos, relatedSituations, scientificProofClaim, shareCount, streakCount, upNextQueue, videoThumbnail, viewCount, watchCount. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Logical properties only. Components must be reusable with real data later without modification.

Output only the files above.
```

## Prompt 4B — 05-kid-mode-player: Kid Mode Player (وقت الحكاية)

Attach: `screens/05-kid-mode-player.png`, `screens/05-kid-mode-player.html`.

```
Build screen 05-kid-mode-player ("Kid Mode Player", route /kid/watch/[conversationId]) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the spec: Full-screen locked canvas, always warm-dark theme. Centered 16:9 MuxSanctuaryPlayer with play/pause and a thin progress bar filling from the right. Captions on. A small low-contrast 'للوالدين' lock at the bottom end corner opens the ParentGateDialog. On end: calm end-card with the parent–child prompt and one button 'انتهت الحكاية' that opens the Parent Gate. No chrome, links, menus, text inputs, suggestions or autoplay.

Data contract (view_dto, already defined in types/index.ts):
{
  "entities": [
    {
      "name": "MuxSanctuaryPlayerState",
      "fields": [
        {
          "name": "playbackId",
          "type": "string"
        },
        {
          "name": "captionsTrackUrl",
          "type": "string"
        },
        {
          "name": "isPlaying",
          "type": "boolean"
        },
        {
          "name": "positionSeconds",
          "type": "number"
        },
        {
          "name": "durationSeconds",
          "type": "number"
        },
        {
          "name": "ended",
          "type": "boolean"
        }
      ],
      "actions": [
        "play",
        "pause",
        "replaySameStory",
        "openParentGate"
      ]
    },
    {
      "name": "EndCardPrompt",
      "fields": [
        {
          "name": "promptText",
          "type": "string (MSA, parent-addressed, neutral)"
        },
        {
          "name": "triggerContext",
          "type": "TriggerContext"
        }
      ],
      "actions": [
        "openParentGate"
      ]
    }
  ]
}

Build:
1. One component per entity in view_dto, in components/05-kid-mode-player/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op), using the callback types from types/index.ts.
2. components/05-kid-mode-player/05-kid-mode-player-screen.tsx composing them. It accepts { data, state } where state is one of: ready, playing, paused, ended, load_failed. Render a Skeleton for loading, the shared empty component for empty, and the shared error component for error.
3. mocks/05-kid-mode-player.ts exporting realistic mock data typed against types/index.ts: one fixture for default and one per other state. Write the copy in simplified Modern Standard Arabic, at most 14 words per sentence, with believable names, dates (Western numerals) and lengths, including one long and one short label to expose truncation. Never use these words in copy: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة.
4. The route page imports the default mock and renders the screen. Navigation targets (04-situation-view) are plain links, nothing more.

Forbidden fields (anti_fields): adSlot, autoplayNext, behaviorQualityScore, childAvatarPhoto, childLoginCredentials, childName, clinicalDiagnosis, commentCount, commentThread, downloadButton, endScreenSuggestions, externalLinks, freeTextPromptToModel, improvementPercentage, languageModelOutputShownToParent, likeButton, likeCount, milestoneProgress, parentGender, peerComparison, pictureInPictureToggle, playbackSpeedMenu, recommendedVideos, relatedVideos, scientificProofClaim, searchInput, shareButton, shareCount, streakCount, upNextQueue, viewCount. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Logical properties only. Components must be reusable with real data later without modification.

Output only the files above.
```

## Prompt 4B — 06-one-week-checkin: One-Week Check-In (متابعة بعد أسبوع)

Attach: `screens/06-one-week-checkin.png`, `screens/06-one-week-checkin.html`.

```
Build screen 06-one-week-checkin ("One-Week Check-In", route /parent/children/[childId]/situations/[conversationId]/check-in) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the spec: Single-column 3-step card, each step a RadioGroup with 3–4 large options that auto-advance on tap. Three dots for progress. Result view: one supportive message from a template and at most one optional next-step button. No chart, no score, no comparison.

Data contract (view_dto, already defined in types/index.ts):
{
  "entities": [
    {
      "name": "CheckInStep",
      "fields": [
        {
          "name": "stepIndex",
          "type": "1 | 2 | 3"
        },
        {
          "name": "question",
          "type": "string"
        },
        {
          "name": "options",
          "type": "Array<{ id: string; label: string }>"
        }
      ],
      "actions": [
        "selectOption",
        "back"
      ]
    },
    {
      "name": "CheckInAnswers",
      "fields": [
        {
          "name": "conversationId",
          "type": "string"
        },
        {
          "name": "howItWent",
          "type": "'easier' | 'about_the_same' | 'harder' | 'did_not_try'"
        },
        {
          "name": "whatYouUsed",
          "type": "'say_this' | 'do_this' | 'story_conversation' | 'something_else'"
        },
        {
          "name": "nextStep",
          "type": "'same_guidance' | 'new_situation' | 'pause'"
        }
      ],
      "actions": [
        "submitCheckIn",
        "dismissWithoutAnswering"
      ]
    },
    {
      "name": "CheckInResult",
      "fields": [
        {
          "name": "supportiveMessage",
          "type": "string (template keyed by howItWent × triggerContext)"
        },
        {
          "name": "suggestedAction",
          "type": "'reopen_guidance' | 'start_new_intake' | 'none'"
        },
        {
          "name": "supportSuggestion",
          "type": "boolean (true when howItWent = harder, non-blocking)"
        }
      ],
      "actions": [
        "reopenGuidance",
        "startNewIntake",
        "close"
      ]
    }
  ]
}

Build:
1. One component per entity in view_dto, in components/06-one-week-checkin/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op), using the callback types from types/index.ts.
2. components/06-one-week-checkin/06-one-week-checkin-screen.tsx composing them. It accepts { data, state } where state is one of: step_1, step_2, step_3, result, error. Render a Skeleton for loading, the shared empty component for empty, and the shared error component for error.
3. mocks/06-one-week-checkin.ts exporting realistic mock data typed against types/index.ts: one fixture for default and one per other state. Write the copy in simplified Modern Standard Arabic, at most 14 words per sentence, with believable names, dates (Western numerals) and lengths, including one long and one short label to expose truncation. Never use these words in copy: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة.
4. The route page imports the default mock and renders the screen. Navigation targets (03-guided-intake, 04-situation-view, 01-home, 07-safety-and-fallback) are plain links, nothing more.

Forbidden fields (anti_fields): adSlot, autoplayNext, behaviorQualityScore, childAvatarPhoto, childLoginCredentials, clinicalDiagnosis, commentCount, freeTextPromptToModel, freeTextReflection, improvementPercentage, languageModelOutputShownToParent, likeCount, milestoneBadge, milestoneProgress, parentGender, peerComparison, progressChart, recommendedVideos, scientificProofClaim, shareCount, streakCount, upNextQueue, videoRecommendation, viewCount. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Logical properties only. Components must be reusable with real data later without modification.

Output only the files above.
```

## Prompt 4B — 07-safety-and-fallback: Safety Redirect & Fallback (نحتاج أن نتوقف هنا)

Attach: `screens/07-safety-and-fallback.png`, `screens/07-safety-and-fallback.html`.

```
Build screen 07-safety-and-fallback ("Safety Redirect & Fallback", route /parent/children/[childId]/situations/[conversationId]/support) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the spec: Single column, neutral calm tone (no red). Kind opening sentence, one plain sentence on what the tool is and is not, then a Card with region-aware support resources (for safety/professional support) or 'we do not have guidance for this yet' with a way to adjust answers (for fallback). Secondary actions: 'عدّل إجاباتي' and 'العودة للرئيسية'. No guidance content is shown or stored for redirected cases.

Data contract (view_dto, already defined in types/index.ts):
{
  "entities": [
    {
      "name": "SupportCard",
      "fields": [
        {
          "name": "reasonCategory",
          "type": "'safety_concern' | 'professional_support_suggested' | 'age_out_of_scope' | 'template_unavailable'"
        },
        {
          "name": "messageTemplateId",
          "type": "string"
        },
        {
          "name": "resources",
          "type": "Array<{ label: string; contactType: 'phone' | 'web'; value: string; regionCode: string }> (empty for template_unavailable and age_out_of_scope)"
        },
        {
          "name": "canEditAnswers",
          "type": "boolean"
        }
      ],
      "actions": [
        "editAnswers",
        "backToHome",
        "openResource"
      ]
    }
  ]
}

Build:
1. One component per entity in view_dto, in components/07-safety-and-fallback/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op), using the callback types from types/index.ts.
2. components/07-safety-and-fallback/07-safety-and-fallback-screen.tsx composing them. It accepts { data, state } where state is one of: safety_concern, professional_support_suggested, age_out_of_scope, template_unavailable. Render a Skeleton for loading, the shared empty component for empty, and the shared error component for error.
3. mocks/07-safety-and-fallback.ts exporting realistic mock data typed against types/index.ts: one fixture for default and one per other state. Write the copy in simplified Modern Standard Arabic, at most 14 words per sentence, with believable names, dates (Western numerals) and lengths, including one long and one short label to expose truncation. Never use these words in copy: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة.
4. The route page imports the default mock and renders the screen. Navigation targets (03-guided-intake, 01-home) are plain links, nothing more.

Forbidden fields (anti_fields): accusatoryLanguage, adSlot, autoplayNext, behaviorQualityScore, childAvatarPhoto, childFirstName, childLoginCredentials, clinicalDiagnosis, commentCount, flaggedKeywordsList, freeTextPromptToModel, generatedAdviceForFlaggedCase, guidanceSnapshot, improvementPercentage, languageModelOutputShownToParent, likeCount, milestoneProgress, parentGender, peerComparison, recommendedVideos, riskScore, scientificProofClaim, screeningModelConfidence, shareCount, storyStatus, streakCount, upNextQueue, viewCount. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Logical properties only. Components must be reusable with real data later without modification.

Output only the files above.
```

## Prompt 4B — overlay:child-editor: Child Editor (بيانات الطفل)

Attach: `screens/overlay:child-editor.png`, `screens/overlay:child-editor.html`.

```
Build screen overlay:child-editor ("Child Editor", route overlay (Sheet/Dialog, no route)) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the spec: Add or edit a child's minimal details so guidance can agree in age and gender.

Data contract (view_dto, already defined in types/index.ts):
{
  "entities": [
    {
      "name": "ChildForm",
      "fields": [
        {
          "name": "childId",
          "type": "string | null"
        },
        {
          "name": "firstName",
          "type": "string (max 20)"
        },
        {
          "name": "ageYears",
          "type": "3 | 4 | 5"
        },
        {
          "name": "gender",
          "type": "'boy' | 'girl'"
        }
      ],
      "actions": [
        "saveChild",
        "deleteChild (requires parent gate)"
      ]
    }
  ]
}

Build:
1. One component per entity in view_dto, in components/overlay:child-editor/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op), using the callback types from types/index.ts.
2. components/overlay:child-editor/overlay:child-editor-screen.tsx composing them. It accepts { data, state } where state is one of: default. Render a Skeleton for loading, the shared empty component for empty, and the shared error component for error.
3. mocks/overlay:child-editor.ts exporting realistic mock data typed against types/index.ts: one fixture for default and one per other state. Write the copy in simplified Modern Standard Arabic, at most 14 words per sentence, with believable names, dates (Western numerals) and lengths, including one long and one short label to expose truncation. Never use these words in copy: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة.
4. The route page imports the default mock and renders the screen. Navigation targets (none) are plain links, nothing more.

Forbidden fields (anti_fields): adSlot, autoplayNext, behaviorQualityScore, childAvatarPhoto, childLoginCredentials, childPassword, childPin, clinicalDiagnosis, commentCount, dateOfBirth, diagnosis, freeTextPromptToModel, healthNotes, improvementPercentage, languageModelOutputShownToParent, likeCount, milestoneProgress, parentGender, peerComparison, photo, recommendedVideos, school, scientificProofClaim, shareCount, streakCount, surname, upNextQueue, viewCount. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Logical properties only. Components must be reusable with real data later without modification.

Output only the files above.
```

## Prompt 4B — overlay:settings-privacy: Settings & Privacy (الإعدادات والخصوصية)

Attach: `screens/overlay:settings-privacy.png`, `screens/overlay:settings-privacy.html`.

```
Build screen overlay:settings-privacy ("Settings & Privacy", route overlay (Sheet/Dialog, no route)) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the spec: Manage reminders, theme, children, and data (export/delete).

Data contract (view_dto, already defined in types/index.ts):
{
  "entities": [
    {
      "name": "AccountSummary",
      "fields": [
        {
          "name": "email",
          "type": "string | null"
        },
        {
          "name": "preferredTheme",
          "type": "'light' | 'dark' | 'system'"
        }
      ],
      "actions": [
        "updateTheme",
        "signOut",
        "manageAccountViaClerk"
      ]
    },
    {
      "name": "ReminderSettings",
      "fields": [
        {
          "name": "checkInReminderEnabled",
          "type": "boolean"
        },
        {
          "name": "channel",
          "type": "'push' | 'email' | 'none'"
        },
        {
          "name": "quietHours",
          "type": "{ start: 'HH:mm'; end: 'HH:mm' }"
        }
      ],
      "actions": [
        "toggleReminder",
        "setChannel",
        "setQuietHours"
      ]
    },
    {
      "name": "ChildrenList",
      "fields": [
        {
          "name": "children",
          "type": "Array<{ childId: string; firstName: string; ageBand: 3 | 4 | 5 }>"
        }
      ],
      "actions": [
        "openChildEditor",
        "addChild"
      ]
    },
    {
      "name": "DataControls",
      "fields": [
        {
          "name": "lastExportAt",
          "type": "ISODateString | null"
        }
      ],
      "actions": [
        "exportMyData",
        "deleteSituation",
        "deleteChildAndData",
        "deleteAllData"
      ]
    },
    {
      "name": "HelpAndLegal",
      "fields": [
        {
          "name": "educationalDisclaimerText",
          "type": "string"
        },
        {
          "name": "privacyPolicyUrl",
          "type": "string"
        },
        {
          "name": "contactEmail",
          "type": "string"
        }
      ],
      "actions": [
        "openHelp",
        "contactSupport"
      ]
    }
  ]
}

Build:
1. One component per entity in view_dto, in components/overlay:settings-privacy/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op), using the callback types from types/index.ts.
2. components/overlay:settings-privacy/overlay:settings-privacy-screen.tsx composing them. It accepts { data, state } where state is one of: default. Render a Skeleton for loading, the shared empty component for empty, and the shared error component for error.
3. mocks/overlay:settings-privacy.ts exporting realistic mock data typed against types/index.ts: one fixture for default and one per other state. Write the copy in simplified Modern Standard Arabic, at most 14 words per sentence, with believable names, dates (Western numerals) and lengths, including one long and one short label to expose truncation. Never use these words in copy: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة.
4. The route page imports the default mock and renders the screen. Navigation targets (none) are plain links, nothing more.

Forbidden fields (anti_fields): adPersonalizationToggle, adSlot, autoplayNext, behaviorQualityScore, childAvatarPhoto, childLoginCredentials, clinicalDiagnosis, commentCount, freeTextPromptToModel, improvementPercentage, languageModelOutputShownToParent, likeCount, milestoneProgress, parentGender, peerComparison, recommendedVideos, scientificProofClaim, shareCount, streakCount, subscriptionUpsellBanner, upNextQueue, viewCount, watchHistory. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Logical properties only. Components must be reusable with real data later without modification.

Output only the files above.
```

## Prompt 4B — overlay:parent-gate: Parent Gate (للوالدين فقط)

Attach: `screens/overlay:parent-gate.png`, `screens/overlay:parent-gate.html`.

```
Build screen overlay:parent-gate ("Parent Gate", route overlay (Sheet/Dialog, no route)) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the spec: Confirm an adult is present before exiting Kid Mode or performing destructive actions.

Data contract (view_dto, already defined in types/index.ts):
{
  "entities": [
    {
      "name": "ParentGateChallenge",
      "fields": [
        {
          "name": "challengeId",
          "type": "string (server-issued; the answer is verified server-side, never sent to the client)"
        },
        {
          "name": "challengeType",
          "type": "'arabic_number_word' | 'press_and_hold_3s'"
        },
        {
          "name": "choices",
          "type": "string[] (6)"
        },
        {
          "name": "attemptsRemaining",
          "type": "number"
        },
        {
          "name": "cooldownSecondsRemaining",
          "type": "number (60s after 3 failures)"
        }
      ],
      "actions": [
        "submitAnswer",
        "completeHold",
        "cancel"
      ]
    }
  ]
}

Build:
1. One component per entity in view_dto, in components/overlay:parent-gate/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op), using the callback types from types/index.ts.
2. components/overlay:parent-gate/overlay:parent-gate-screen.tsx composing them. It accepts { data, state } where state is one of: default. Render a Skeleton for loading, the shared empty component for empty, and the shared error component for error.
3. mocks/overlay:parent-gate.ts exporting realistic mock data typed against types/index.ts: one fixture for default and one per other state. Write the copy in simplified Modern Standard Arabic, at most 14 words per sentence, with believable names, dates (Western numerals) and lengths, including one long and one short label to expose truncation. Never use these words in copy: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة.
4. The route page imports the default mock and renders the screen. Navigation targets (none) are plain links, nothing more.

Forbidden fields (anti_fields): adSlot, answerHint, autoplayNext, behaviorQualityScore, biometricData, childAvatarPhoto, childLoginCredentials, clinicalDiagnosis, commentCount, freeTextPromptToModel, improvementPercentage, languageModelOutputShownToParent, likeCount, milestoneProgress, parentGender, peerComparison, pinCode, recommendedVideos, scientificProofClaim, shareCount, streakCount, upNextQueue, viewCount. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Logical properties only. Components must be reusable with real data later without modification.

Output only the files above.
```

---

## Per-screen extra constraints (append to the matching 4B prompt)

- **04-situation-view:** the GuidanceCard is first in DOM order and visual order; the story button is never above it. The "تجنّب هذا" block uses a thin border and a small dot, never a red fill. Sections: sayThis renders three separate lines; doThis renders before / after / reinforce.
- **05-kid-mode-player:** force the dark variant with a wrapper class regardless of theme; no focusable element except play/pause and the "للوالدين" pill; the progress bar fills from the right; the play icon is not mirrored. In the UI phase the player may use a plain video element with the mock source; MuxSanctuaryPlayer wiring comes later.
- **overlay:parent-gate:** focus trapped, no outside-click dismissal, six choices in a 2 by 3 grid, press-and-hold alternative with a visible fill; the mock never contains the correct answer in client props.
- **03-guided-intake:** one decision per step, a visible back on every step, dots (not a percentage) for progress, option cards at least 72px tall and fully tappable, "none" and "nothing yet" options exclusive.

## If v0 over-builds

Do not patch around it. Send: "Remove all data fetching, state and logic. Keep only presentational components typed from types/index.ts, fed by mocks."
