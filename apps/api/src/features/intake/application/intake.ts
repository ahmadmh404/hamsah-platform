import {
  behaviorsByContext,
  type IntakeDraftPayload as IntakeDraftPayloadDto,
  type ParentReaction,
  type SafetySignal,
} from "@hamsa/contracts";
import type {
  ChildId,
  ClerkUserId,
  ParentId,
} from "../../home/application/home";

export type IntakeDraft = IntakeDraftPayloadDto;

/** The full validated intake answers that become one conversation. */
export interface IntakeSubmission {
  readonly ageAtSituation: 3 | 4 | 5;
  readonly triggerContext: IntakeDraftPayloadDto["triggerContext"] & string;
  readonly behaviorType: IntakeDraftPayloadDto["behaviorType"] & string;
  readonly parentReactions: readonly ParentReaction[];
  readonly safetySignals: readonly SafetySignal[];
}

/** Only what the screening screen needs; the optional note stays in memory. */
export interface ScreeningRequest {
  readonly ageAtSituation: 3 | 4 | 5;
  readonly triggerContext: IntakeSubmission["triggerContext"];
  readonly behaviorType: IntakeSubmission["behaviorType"];
  readonly parentReactions: readonly ParentReaction[];
  readonly safetySignals: readonly SafetySignal[];
  readonly optionalNote: string | null;
}

export type ScreeningOutcome = "passed" | "redirected";

/** Closed set of redirect reasons written by the screen (spec 0010). */
export type ScreeningReasonCategory =
  | "safety_concern"
  | "professional_support_suggested"
  | "age_out_of_scope"
  | "template_unavailable";

/** The full screening decision: outcome, and a category when redirected. */
export type ScreeningDecision =
  | { readonly outcome: "passed" }
  | {
      readonly outcome: "redirected";
      readonly reasonCategory: ScreeningReasonCategory;
    };

/** Feature 8 replaced the passing stub with the real rule based screen. */
export interface ScreeningPort {
  screen(request: ScreeningRequest): Promise<ScreeningDecision>;
}

export interface SubmitIntakeResult {
  readonly conversationId: string;
  readonly state: "safety_screening";
  readonly next: "safety_screen";
  /** Internal screening decision for the route's structured log; never serialized. */
  readonly screening: ScreeningDecision;
}

export interface IntakeRepository {
  ensureParent(clerkUserId: ClerkUserId): Promise<ParentId>;
  /** True only when the child exists and belongs to this parent. */
  childBelongs(parentId: ParentId, childId: ChildId): Promise<boolean>;
  findDraft(parentId: ParentId, childId: ChildId): Promise<IntakeDraft | null>;
  saveDraft(
    parentId: ParentId,
    childId: ChildId,
    payload: IntakeDraft,
    now: Date,
  ): Promise<boolean>;
  deleteDraft(parentId: ParentId, childId: ChildId): Promise<boolean>;
  /**
   * Inserts the conversation with its screening outcome and removes the
   * child's draft in one transaction. Returns null when the child is gone.
   */
  createConversationAndClearDraft(
    parentId: ParentId,
    childId: ChildId,
    input: {
      readonly submission: IntakeSubmission;
      readonly decision: ScreeningDecision;
    },
  ): Promise<string | null>;
}

export class IntakeChildNotFoundError extends Error {
  constructor() {
    super("The requested child does not belong to this parent");
    this.name = "IntakeChildNotFoundError";
  }
}

export class IntakeRateLimitedError extends Error {
  constructor() {
    super("Too many intake submissions in this hour");
    this.name = "IntakeRateLimitedError";
  }
}

const isValidAge = (value: unknown): value is 3 | 4 | 5 =>
  value === 3 || value === 4 || value === 5;
const isValidContext = (
  value: unknown,
): value is IntakeSubmission["triggerContext"] =>
  typeof value === "string" && value in behaviorsByContext;
const isValidBehavior = (
  value: unknown,
  context: IntakeSubmission["triggerContext"],
): value is IntakeSubmission["behaviorType"] =>
  typeof value === "string" &&
  (behaviorsByContext[context] as readonly string[]).includes(value);

const parentReactionsEnum: readonly ParentReaction[] = [
  "hit",
  "threatened",
  "yelled",
  "blamed",
  "ignored",
  "gave_in",
  "nothing_yet",
];
const safetySignalsEnum: readonly SafetySignal[] = [
  "someone_was_hurt",
  "child_hurt_self",
  "happens_very_often",
  "developmental_regression",
  "worried_about_safety",
  "none",
];

function sanitizeReactions(value: unknown): ParentReaction[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const chosen = value.filter((item): item is ParentReaction =>
    parentReactionsEnum.includes(item as ParentReaction),
  );
  const unique = Array.from(new Set(chosen));
  if (unique.length === 0) return undefined;
  if (unique.includes("nothing_yet")) return ["nothing_yet"];
  return unique;
}

function sanitizeSignals(value: unknown): SafetySignal[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const chosen = value.filter((item): item is SafetySignal =>
    safetySignalsEnum.includes(item as SafetySignal),
  );
  const unique = Array.from(new Set(chosen));
  if (unique.length === 0) return undefined;
  if (unique.includes("none")) return ["none"];
  return unique;
}

/**
 * Repairs inconsistent stored draft values before they reach the client:
 * unknown or invalid values are dropped, a behavior that does not belong to
 * the context is removed, and an exclusive answer absorbs the others.
 * The note key is never carried through.
 */
export function sanitizeDraft(payload: unknown): IntakeDraft {
  if (typeof payload !== "object" || payload === null) return {};
  const record = payload as Record<string, unknown>;
  const draft: {
    ageAtSituation?: 3 | 4 | 5;
    triggerContext?: IntakeSubmission["triggerContext"];
    behaviorType?: IntakeSubmission["behaviorType"];
    parentReactions?: ParentReaction[];
    safetySignals?: SafetySignal[];
  } = {};
  if (isValidAge(record.ageAtSituation))
    draft.ageAtSituation = record.ageAtSituation;
  if (isValidContext(record.triggerContext))
    draft.triggerContext = record.triggerContext;
  if (
    draft.triggerContext !== undefined &&
    isValidBehavior(record.behaviorType, draft.triggerContext)
  )
    draft.behaviorType = record.behaviorType;
  const reactions = sanitizeReactions(record.parentReactions);
  if (reactions) draft.parentReactions = reactions;
  const signals = sanitizeSignals(record.safetySignals);
  if (signals) draft.safetySignals = signals;
  return draft;
}

/** Fixed hour window limiter, keyed by parent id and driven by the injected clock. */
export interface SubmitRateLimiter {
  consume(parentId: ParentId): boolean;
}

const HOUR_MS = 60 * 60 * 1000;
const SUBMITS_PER_HOUR = 10;

export function createSubmitRateLimiter(
  clock: { now(): Date },
  limit = SUBMITS_PER_HOUR,
  windowMs = HOUR_MS,
): SubmitRateLimiter {
  const windows = new Map<ParentId, { windowStart: number; count: number }>();
  return {
    consume(ownerId) {
      const now = clock.now().getTime();
      const windowStart = Math.floor(now / windowMs) * windowMs;
      const entry = windows.get(ownerId);
      if (!entry || entry.windowStart !== windowStart) {
        windows.set(ownerId, { windowStart, count: 1 });
        return true;
      }
      if (entry.count >= limit) return false;
      entry.count += 1;
      return true;
    },
  };
}

export interface IntakeService {
  readDraft(
    clerkId: ClerkUserId,
    childId: ChildId,
  ): Promise<IntakeDraft | null>;
  saveDraft(
    clerkId: ClerkUserId,
    childId: ChildId,
    payload: IntakeDraft,
  ): Promise<void>;
  deleteDraft(clerkId: ClerkUserId, childId: ChildId): Promise<void>;
  submit(
    clerkId: ClerkUserId,
    childId: ChildId,
    submission: IntakeSubmission,
    optionalNote: string | null,
  ): Promise<SubmitIntakeResult>;
}

export interface IntakeServiceDependencies {
  readonly repository: IntakeRepository;
  readonly screening: ScreeningPort;
  readonly rateLimiter: SubmitRateLimiter;
  readonly clock: { now(): Date };
}

export function createIntakeService(
  dependencies: IntakeServiceDependencies,
): IntakeService {
  const { repository, screening, rateLimiter, clock } = dependencies;

  const resolveChild = async (clerkId: ClerkUserId, child: ChildId) => {
    const owner = await repository.ensureParent(clerkId);
    return { owner, child };
  };

  return {
    async readDraft(clerkId, child) {
      const { owner } = await resolveChild(clerkId, child);
      if (!(await repository.childBelongs(owner, child)))
        throw new IntakeChildNotFoundError();
      const stored = await repository.findDraft(owner, child);
      return stored ? sanitizeDraft(stored) : null;
    },

    async saveDraft(clerkId, child, payload) {
      const { owner } = await resolveChild(clerkId, child);
      if (!(await repository.childBelongs(owner, child)))
        throw new IntakeChildNotFoundError();
      const saved = await repository.saveDraft(
        owner,
        child,
        sanitizeDraft(payload),
        clock.now(),
      );
      if (!saved) throw new IntakeChildNotFoundError();
    },

    async deleteDraft(clerkId, child) {
      const { owner } = await resolveChild(clerkId, child);
      if (!(await repository.childBelongs(owner, child)))
        throw new IntakeChildNotFoundError();
      await repository.deleteDraft(owner, child);
    },

    async submit(clerkId, child, submission, optionalNote) {
      const { owner } = await resolveChild(clerkId, child);
      if (!(await repository.childBelongs(owner, child)))
        throw new IntakeChildNotFoundError();
      if (!rateLimiter.consume(owner)) throw new IntakeRateLimitedError();
      // The note is passed to the screening port in memory only and dropped
      // before any persistence call.
      const decision = await screening.screen({
        ...submission,
        optionalNote,
      });

      const conversationId = await repository.createConversationAndClearDraft(
        owner,
        child,
        { submission, decision },
      );
      if (!conversationId) throw new IntakeChildNotFoundError();
      return {
        conversationId,
        state: "safety_screening",
        next: "safety_screen",
        screening: decision,
      };
    },
  };
}
