import { describe, expect, it, vi } from "vitest";
import type { SupportResource } from "@hamsa/contracts";
import {
  clerkUserId,
  parentId,
  type ParentId,
} from "../../home/application/home";
import {
  canEditAnswersFor,
  conversationId,
  createRuleScreeningPort,
  createSafetyService,
  messageTemplateIdFor,
  SafetyConversationNotFoundError,
  SafetyConversationNotSupportableError,
  type SafetyConversationRecord,
  type SafetyRepository,
} from "./safety";

const clerk = clerkUserId("clerk-user-1");
const owner = parentId("parent-1");
const conv = conversationId("123e4567-e89b-42d3-a456-4266141740aa");

const resource: SupportResource = {
  id: "123e4567-e89b-42d3-a456-426614174002",
  label: "خط المساعدة",
  contactType: "phone",
  value: "12345",
  regionCode: "SY",
};

function makeRepository(
  overrides: Partial<SafetyRepository> = {},
): SafetyRepository {
  return {
    ensureParent: vi.fn().mockResolvedValue(owner),
    findConversation: vi.fn().mockResolvedValue(null),
    listActiveResources: vi.fn().mockResolvedValue([resource]),
    ...overrides,
  };
}

const record = (
  over: Partial<SafetyConversationRecord> = {},
): SafetyConversationRecord => ({
  conversationId: conv,
  childId: "123e4567-e89b-42d3-a456-426614174000",
  childFirstName: "ليلى",
  state: "redirected",
  safetyOutcome: "redirected",
  reasonCategory: "safety_concern",
  hasGuidanceSnapshot: false,
  ...over,
});

function makeService(repository: SafetyRepository, _owner: ParentId = owner) {
  void _owner;
  return createSafetyService({ repository });
}

describe("safety service read", () => {
  it("returns the redirect read with template id, resources and editable answers (AC-8, AC-10, AC-12)", async () => {
    const repo = makeRepository({
      findConversation: vi.fn().mockResolvedValue(record()),
    });
    const result = await makeService(repo).readSafety(clerk, conv);
    expect(result).toEqual({
      conversationId: conv,
      childId: "123e4567-e89b-42d3-a456-426614174000",
      state: "redirected",
      safetyOutcome: "redirected",
      reasonCategory: "safety_concern",
      messageTemplateId: "safety_concern_v1",
      resources: [resource],
      canEditAnswers: true,
      childFirstName: "ليلى",
    });
    expect(repo.findConversation).toHaveBeenCalledWith(owner, conv);
  });

  it("returns the passed read with null category and template and no resources (AC-8, AC-18)", async () => {
    const repo = makeRepository({
      findConversation: vi.fn().mockResolvedValue(
        record({
          state: "safety_screening",
          safetyOutcome: "passed",
          reasonCategory: null,
        }),
      ),
    });
    const result = await makeService(repo).readSafety(clerk, conv);
    expect(result).toMatchObject({
      safetyOutcome: "passed",
      reasonCategory: null,
      messageTemplateId: null,
      resources: [],
      canEditAnswers: false,
    });
    expect(repo.listActiveResources).not.toHaveBeenCalled();
  });

  it("shows no resources and no edit for template_unavailable (AC-10, AC-12)", async () => {
    const repo = makeRepository({
      findConversation: vi
        .fn()
        .mockResolvedValue(record({ reasonCategory: "template_unavailable" })),
    });
    const result = await makeService(repo).readSafety(clerk, conv);
    expect(result).toMatchObject({
      messageTemplateId: "template_unavailable_v1",
      resources: [],
      canEditAnswers: false,
    });
  });

  it("shows age_out_of_scope with no resources but editable answers (AC-4, AC-12)", async () => {
    const repo = makeRepository({
      findConversation: vi
        .fn()
        .mockResolvedValue(record({ reasonCategory: "age_out_of_scope" })),
    });
    const result = await makeService(repo).readSafety(clerk, conv);
    expect(result).toMatchObject({
      reasonCategory: "age_out_of_scope",
      resources: [],
      canEditAnswers: true,
    });
  });

  it("throws not found for a foreign or unknown conversation (AC-8)", async () => {
    const repo = makeRepository({
      findConversation: vi.fn().mockResolvedValue(null),
    });
    await expect(
      makeService(repo).readSafety(clerk, conv),
    ).rejects.toBeInstanceOf(SafetyConversationNotFoundError);
  });

  it("handles an empty resource list (AC-10)", async () => {
    const repo = makeRepository({
      findConversation: vi.fn().mockResolvedValue(record()),
      listActiveResources: vi.fn().mockResolvedValue([]),
    });
    const result = await makeService(repo).readSafety(clerk, conv);
    expect(result.resources).toEqual([]);
  });
});

describe("safety service support card (OP-11)", () => {
  it("returns the support card for a redirected conversation (AC-9)", async () => {
    const repo = makeRepository({
      findConversation: vi.fn().mockResolvedValue(record()),
    });
    const card = await makeService(repo).readSupportCard(clerk, conv);
    expect(card).toEqual({
      conversationId: conv,
      reasonCategory: "safety_concern",
      messageTemplateId: "safety_concern_v1",
      resources: [resource],
      canEditAnswers: true,
    });
  });

  it("returns the support card for a fallback_no_template conversation (AC-9)", async () => {
    const repo = makeRepository({
      findConversation: vi.fn().mockResolvedValue(
        record({
          state: "fallback_no_template",
          safetyOutcome: "passed",
          reasonCategory: "template_unavailable",
        }),
      ),
    });
    const card = await makeService(repo).readSupportCard(clerk, conv);
    expect(card.reasonCategory).toBe("template_unavailable");
    expect(card.resources).toEqual([]);
  });

  it("is not found for a passed or screening conversation (AC-9)", async () => {
    const repo = makeRepository({
      findConversation: vi.fn().mockResolvedValue(
        record({
          state: "safety_screening",
          safetyOutcome: "passed",
          reasonCategory: null,
        }),
      ),
    });
    await expect(
      makeService(repo).readSupportCard(clerk, conv),
    ).rejects.toBeInstanceOf(SafetyConversationNotSupportableError);
  });

  it("is not found for a foreign conversation (AC-9)", async () => {
    const repo = makeRepository({
      findConversation: vi.fn().mockResolvedValue(null),
    });
    await expect(
      makeService(repo).readSupportCard(clerk, conv),
    ).rejects.toBeInstanceOf(SafetyConversationNotFoundError);
  });
});

describe("safety copy maps", () => {
  it("maps each category to one fixed template id (AC-11)", () => {
    expect(messageTemplateIdFor("safety_concern")).toBe("safety_concern_v1");
    expect(messageTemplateIdFor("professional_support_suggested")).toBe(
      "professional_support_v1",
    );
    expect(messageTemplateIdFor("age_out_of_scope")).toBe(
      "age_out_of_scope_v1",
    );
    expect(messageTemplateIdFor("template_unavailable")).toBe(
      "template_unavailable_v1",
    );
  });

  it("makes only template_unavailable not editable (AC-12)", () => {
    expect(canEditAnswersFor("template_unavailable")).toBe(false);
    expect(canEditAnswersFor("age_out_of_scope")).toBe(true);
    expect(canEditAnswersFor("safety_concern")).toBe(true);
    expect(canEditAnswersFor("professional_support_suggested")).toBe(true);
  });
});

describe("rule screening port", () => {
  const submission = {
    ageAtSituation: 4 as const,
    triggerContext: "sleep" as const,
    behaviorType: "stall_bedtime" as const,
    parentReactions: ["yelled" as const],
    safetySignals: ["none" as const],
  };

  it("passes a clean submission (AC-5)", async () => {
    const port = createRuleScreeningPort(["دم"]);
    await expect(
      port.screen({ ...submission, optionalNote: null }),
    ).resolves.toEqual({ outcome: "passed" });
  });

  it("returns the redirect category for a signal or note hit (AC-1, AC-2)", async () => {
    const port = createRuleScreeningPort(["دم"]);
    await expect(
      port.screen({ ...submission, optionalNote: "عنده دم" }),
    ).resolves.toEqual({
      outcome: "redirected",
      reasonCategory: "professional_support_suggested",
    });
    await expect(
      port.screen({
        ...submission,
        safetySignals: ["child_hurt_self"],
        optionalNote: null,
      }),
    ).resolves.toEqual({
      outcome: "redirected",
      reasonCategory: "safety_concern",
    });
  });
});
