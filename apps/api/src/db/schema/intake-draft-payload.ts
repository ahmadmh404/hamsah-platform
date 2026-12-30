import type {
  BehaviorType,
  ParentReaction,
  SafetySignal,
  TriggerContext,
} from "./shared";

/**
 * The stored guided intake draft payload for one child.
 * Keys stay camelCase so the stored JSON matches the API field names, and the
 * `intake_drafts_payload_no_note_check` constraint keeps `optionalNote` out.
 * Runtime validation lives in the `@hamsa/contracts` intake schemas.
 */
export type IntakeDraftPayload = {
  ageAtSituation?: 3 | 4 | 5;
  triggerContext?: TriggerContext;
  behaviorType?: BehaviorType;
  parentReactions?: ParentReaction[];
  safetySignals?: SafetySignal[];
};
