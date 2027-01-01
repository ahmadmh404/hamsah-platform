import type { SafetyReadResponse, SupportResource } from "@hamsa/contracts";

export type SafetyRead = SafetyReadResponse;
export type SafetyResource = SupportResource;
export type { SupportResource };

/** Loads the safety read for one conversation. */
export type SafetyLoader = (conversationId: string) => Promise<SafetyRead>;

/** A human authored support template, matched by the id the server sends. */
export interface SupportTemplate {
  readonly title: string;
  readonly opening: string;
  readonly scope: string;
}

/** What the screen shows once the read has loaded. */
export type SafetyViewState =
  "support" | "fallback" | "passed" | "loading" | "error" | "not_found";
