import type {
  SafetyReasonCategory,
  SafetyReadResponse,
  SafetyOutcome,
  SupportCard,
  SupportResource,
} from "@hamsa/contracts";
import type {
  ScreeningPort,
  ScreeningRequest,
} from "../../intake/application/intake";
import type { ClerkUserId, ParentId } from "../../home/application/home";
import { screenSafety } from "../domain/rule-screen";

export type ConversationId = string & { readonly __brand: "ConversationId" };

export function conversationId(value: string): ConversationId {
  if (!value.trim()) throw new TypeError("Conversation ID must not be empty");
  return value as ConversationId;
}

/** The stored conversation the safety screen reads, scoped to one parent. */
export interface SafetyConversationRecord {
  readonly conversationId: string;
  readonly childId: string;
  readonly childFirstName: string | null;
  readonly state: SafetyReadResponse["state"];
  readonly safetyOutcome: SafetyOutcome;
  readonly reasonCategory: SafetyReasonCategory | null;
  readonly hasGuidanceSnapshot: boolean;
}

export interface SafetyRepository {
  /** Resolves the parent row for a Clerk user (creates it on first touch). */
  ensureParent(clerkUserId: ClerkUserId): Promise<ParentId>;
  /** Finds a conversation only when its child belongs to this parent. */
  findConversation(
    parentId: ParentId,
    conversationId: ConversationId,
  ): Promise<SafetyConversationRecord | null>;
  /** Active, verified support resources; empty when none exist. */
  listActiveResources(): Promise<readonly SupportResource[]>;
}

export class SafetyConversationNotFoundError extends Error {
  constructor() {
    super("The requested conversation does not belong to this parent");
    this.name = "SafetyConversationNotFoundError";
  }
}

export class SafetyConversationNotSupportableError extends Error {
  constructor() {
    super("The conversation is not redirected or fallback");
    this.name = "SafetyConversationNotSupportableError";
  }
}

/**
 * The fixed message template id per reason category. The category closed set
 * is mirrored here so the API and client agree on one id per cause.
 */
const TEMPLATE_ID_BY_CATEGORY: Readonly<Record<SafetyReasonCategory, string>> =
  {
    safety_concern: "safety_concern_v1",
    professional_support_suggested: "professional_support_v1",
    age_out_of_scope: "age_out_of_scope_v1",
    template_unavailable: "template_unavailable_v1",
  };

export function messageTemplateIdFor(category: SafetyReasonCategory): string {
  return TEMPLATE_ID_BY_CATEGORY[category];
}

export function canEditAnswersFor(category: SafetyReasonCategory): boolean {
  return category !== "template_unavailable";
}

/** Resources are meaningful only for a redirect; passed shows none. */
function resourcesFor(
  category: SafetyReasonCategory | null,
  active: readonly SupportResource[],
): SupportResource[] {
  if (
    category === "safety_concern" ||
    category === "professional_support_suggested"
  )
    return [...active];
  return [];
}

export interface SafetyService {
  readSafety(
    clerkUserId: ClerkUserId,
    conversationId: ConversationId,
  ): Promise<SafetyReadResponse>;
  readSupportCard(
    clerkUserId: ClerkUserId,
    conversationId: ConversationId,
  ): Promise<SupportCard>;
}

export interface SafetyServiceDependencies {
  readonly repository: SafetyRepository;
}

export function createSafetyService(
  dependencies: SafetyServiceDependencies,
): SafetyService {
  const { repository } = dependencies;

  const load = async (
    clerkId: ClerkUserId,
    conversation: ConversationId,
  ): Promise<{
    record: SafetyConversationRecord;
    active: readonly SupportResource[];
  }> => {
    const ownerId = await repository.ensureParent(clerkId);
    const record = await repository.findConversation(ownerId, conversation);
    if (!record) throw new SafetyConversationNotFoundError();
    const active =
      record.reasonCategory === null
        ? []
        : await repository.listActiveResources();
    return { record, active };
  };

  return {
    async readSafety(clerkId, conversation) {
      const { record, active } = await load(clerkId, conversation);
      const category = record.reasonCategory;
      return {
        conversationId: record.conversationId,
        childId: record.childId,
        state: record.state,
        safetyOutcome: record.safetyOutcome,
        reasonCategory: category,
        messageTemplateId: category ? messageTemplateIdFor(category) : null,
        resources: resourcesFor(category, active),
        canEditAnswers: category ? canEditAnswersFor(category) : false,
        childFirstName: record.childFirstName,
      };
    },

    async readSupportCard(clerkId, conversation) {
      const { record, active } = await load(clerkId, conversation);
      if (
        record.state !== "redirected" &&
        record.state !== "fallback_no_template"
      )
        throw new SafetyConversationNotSupportableError();
      const category = record.reasonCategory;
      if (!category) {
        // fallback_no_template always has a category; a redirected row must
        // too. Fail loudly rather than invent one.
        throw new SafetyConversationNotSupportableError();
      }
      return {
        conversationId: record.conversationId,
        reasonCategory: category,
        messageTemplateId: messageTemplateIdFor(category),
        resources: resourcesFor(category, active),
        canEditAnswers: canEditAnswersFor(category),
      };
    },
  };
}

/**
 * The real screening port: wraps the pure rule screen over the draft term
 * list. Throws on any failure so the submit fails closed (AC-13).
 */
export function createRuleScreeningPort(
  terms: readonly string[],
): ScreeningPort {
  return {
    async screen(request: ScreeningRequest) {
      const decision = screenSafety(
        {
          ageAtSituation: request.ageAtSituation,
          parentReactions: request.parentReactions,
          safetySignals: request.safetySignals,
          optionalNote: request.optionalNote,
        },
        terms,
      );
      return decision.outcome === "passed"
        ? { outcome: "passed" as const }
        : {
            outcome: "redirected" as const,
            reasonCategory: decision.reasonCategory,
          };
    },
  };
}
