import type { SafetyReadResponse } from "@hamsa/contracts";

/** The minimal conversation read reused from the safety API. */
export type SituationRead = SafetyReadResponse;

/** Loads the minimal read for one conversation. */
export type SituationLoader = (
  conversationId: string,
) => Promise<SituationRead>;

/** What the situation screen shows once the read settles. */
export type SituationPhase =
  | { readonly kind: "loading" }
  | { readonly kind: "load_error" }
  | { readonly kind: "not_found" }
  | { readonly kind: "ready"; readonly read: SituationRead };
