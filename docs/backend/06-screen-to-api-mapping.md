# 06 — Screen to API mapping

| Screen | Data source | Notes |
|---|---|---|
| 01-home | OP-01 | Backend returns enums; labels built client-side from i18n |
| 02-child-library | OP-03 | `needsCheckIn` computed server-side |
| 03-guided-intake | OP-04a/b, OP-05 | Review summary lines built client-side; submit result decides the next route |
| 04-situation-view | OP-06, OP-07 | Kid-mode drawer text is client i18n |
| 05-kid-mode-player | OP-08a/b, OP-09 | End-card text from `endCardPrompt` |
| 06-one-week-checkin | OP-10a/b | Questions and options are client i18n; result message from OP-10a |
| 07-safety-and-fallback | OP-11 | Message text is client i18n keyed by `messageTemplateId` |
| overlays | OP-02, OP-09, OP-12, OP-13 | |

## Mismatches between the manifest/types and the API
- M-01 `RecentSituationRow.label` is a string in types; the API returns enums. Resolution: client adapter builds the label with i18n. No contract change.
- M-02 `SupportNote.message` and `SupportCard.messageTemplateId`: the API returns template ids; client resolves text. Adapter.
- M-03 `afterStoryPrompt` and `endCardPrompt` were missing from the guidance card: **fixed in types.ts and manifest 2.1.1** (they come from the content entry).
- M-04 `CheckInStep` questions are static copy; not an API shape. Adapter.
- Where the reshaping happens: one adapter module per screen between the HTTP response and the view type; the components do not change when mocks are replaced.
