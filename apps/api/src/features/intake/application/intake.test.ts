import { describe, expect, it, vi } from "vitest";
import { childId, clerkUserId, parentId } from "../../home/application/home";
import {
  createIntakeService,
  createSubmitRateLimiter,
  IntakeChildNotFoundError,
  IntakeRateLimitedError,
  sanitizeDraft,
  type IntakeRepository,
  type ScreeningPort,
} from "./intake";

const owner = parentId("parent-1");
const child = childId("123e4567-e89b-42d3-a456-426614174000");
const clerk = clerkUserId("clerk-user-1");

const fullSubmission = {
  ageAtSituation: 4 as const,
  triggerContext: "sleep" as const,
  behaviorType: "stall_bedtime" as const,
  parentReactions: ["yelled" as const],
  safetySignals: ["none" as const],
};

function makeRepository(
  overrides: Partial<IntakeRepository> = {},
): IntakeRepository {
  return {
    ensureParent: vi.fn().mockResolvedValue(owner),
    childBelongs: vi.fn().mockResolvedValue(true),
    findDraft: vi.fn().mockResolvedValue(null),
    saveDraft: vi.fn().mockResolvedValue(true),
    deleteDraft: vi.fn().mockResolvedValue(true),
    createConversationAndClearDraft: vi
      .fn()
      .mockResolvedValue("123e4567-e89b-42d3-a456-4266141740aa"),
    ...overrides,
  };
}

function makeClock(start = new Date("2026-12-29T10:00:00.000Z")) {
  let now = start;
  return {
    now: () => now,
    set: (next: Date) => {
      now = next;
    },
  };
}

describe("intake service", () => {
  it("reads the sanitized draft, and null when there is none", async () => {
    const repository = makeRepository({
      findDraft: vi.fn().mockResolvedValue({
        ageAtSituation: 4,
        triggerContext: "food",
        behaviorType: "leave_bed",
        parentReactions: ["hit", "nothing_yet"],
        safetySignals: ["none", "someone_was_hurt"],
      }),
    });
    const service = createIntakeService({
      repository,
      screening: { screen: vi.fn().mockResolvedValue({ outcome: "passed" }) },
      rateLimiter: createSubmitRateLimiter(makeClock()),
      clock: makeClock(),
    });
    const draft = await service.readDraft(clerk, child);
    expect(draft).toEqual({
      ageAtSituation: 4,
      triggerContext: "food",
      parentReactions: ["nothing_yet"],
      safetySignals: ["none"],
    });
    expect(repository.findDraft).toHaveBeenCalledWith(owner, child);

    const empty = createIntakeService({
      repository: makeRepository(),
      screening: { screen: vi.fn().mockResolvedValue({ outcome: "passed" }) },
      rateLimiter: createSubmitRateLimiter(makeClock()),
      clock: makeClock(),
    });
    expect(await empty.readDraft(clerk, child)).toBeNull();
  });

  it("throws child not found for a foreign or missing child on every use case", async () => {
    const repository = makeRepository({
      childBelongs: vi.fn().mockResolvedValue(false),
    });
    const service = createIntakeService({
      repository,
      screening: { screen: vi.fn().mockResolvedValue({ outcome: "passed" }) },
      rateLimiter: createSubmitRateLimiter(makeClock()),
      clock: makeClock(),
    });
    await expect(service.readDraft(clerk, child)).rejects.toBeInstanceOf(
      IntakeChildNotFoundError,
    );
    await expect(
      service.saveDraft(clerk, child, { triggerContext: "play" }),
    ).rejects.toBeInstanceOf(IntakeChildNotFoundError);
    await expect(service.deleteDraft(clerk, child)).rejects.toBeInstanceOf(
      IntakeChildNotFoundError,
    );
    await expect(
      service.submit(clerk, child, fullSubmission, null),
    ).rejects.toBeInstanceOf(IntakeChildNotFoundError);
    expect(repository.saveDraft).not.toHaveBeenCalled();
    expect(repository.createConversationAndClearDraft).not.toHaveBeenCalled();
  });

  it("saves a sanitized payload with the injected clock", async () => {
    const clock = makeClock();
    const repository = makeRepository();
    const service = createIntakeService({
      repository,
      screening: { screen: vi.fn().mockResolvedValue({ outcome: "passed" }) },
      rateLimiter: createSubmitRateLimiter(clock),
      clock,
    });
    await service.saveDraft(clerk, child, {
      triggerContext: "play",
      behaviorType: "leave_bed",
      parentReactions: ["yelled"],
    });
    expect(repository.saveDraft).toHaveBeenCalledWith(
      owner,
      child,
      { triggerContext: "play", parentReactions: ["yelled"] },
      clock.now(),
    );
  });

  it("passes the note only to the screening port and never to the repository", async () => {
    const repository = makeRepository();
    const screen = vi.fn().mockResolvedValue({ outcome: "passed" });
    const service = createIntakeService({
      repository,
      screening: { screen } as ScreeningPort,
      rateLimiter: createSubmitRateLimiter(makeClock()),
      clock: makeClock(),
    });
    const result = await service.submit(clerk, child, fullSubmission, "نص");

    expect(screen).toHaveBeenCalledWith({
      ...fullSubmission,
      optionalNote: "نص",
    });
    const persisted = JSON.stringify(
      vi.mocked(repository.createConversationAndClearDraft).mock.calls,
    );
    expect(persisted).not.toContain("optionalNote");
    expect(persisted).not.toContain("نص");
    expect(result).toEqual({
      conversationId: "123e4567-e89b-42d3-a456-4266141740aa",
      state: "safety_screening",
      next: "safety_screen",
      screening: { outcome: "passed" },
    });
  });

  it("rate limits at 10 per fixed hour window per parent and resets after the window", async () => {
    const clock = makeClock(new Date("2026-12-29T10:05:00.000Z"));
    const rateLimiter = createSubmitRateLimiter(clock);
    for (let index = 0; index < 10; index += 1) {
      expect(rateLimiter.consume(owner)).toBe(true);
    }
    expect(rateLimiter.consume(owner)).toBe(false);
    expect(rateLimiter.consume(parentId("parent-2"))).toBe(true);

    clock.set(new Date("2026-12-29T11:00:00.000Z"));
    expect(rateLimiter.consume(owner)).toBe(true);
  });

  it("maps a rejected submission to a rate limited error without screening", async () => {
    const screen = vi.fn().mockResolvedValue({ outcome: "passed" });
    const clock = makeClock(new Date("2026-12-29T10:05:00.000Z"));
    const limiter = createSubmitRateLimiter(clock);
    for (let index = 0; index < 10; index += 1) limiter.consume(owner);
    const service = createIntakeService({
      repository: makeRepository(),
      screening: { screen },
      rateLimiter: limiter,
      clock,
    });
    await expect(
      service.submit(clerk, child, fullSubmission, null),
    ).rejects.toBeInstanceOf(IntakeRateLimitedError);
    expect(screen).not.toHaveBeenCalled();
  });
});

describe("sanitizeDraft", () => {
  it("drops unknown keys, invalid enums, and mismatched behaviors", () => {
    expect(
      sanitizeDraft({
        ageAtSituation: 6,
        triggerContext: "sleep",
        behaviorType: "hit",
        parentReactions: ["unknown", "yelled", "yelled"],
        safetySignals: "none",
        optionalNote: "private",
      }),
    ).toEqual({
      triggerContext: "sleep",
      parentReactions: ["yelled"],
    });
  });

  it("returns an empty object for non-object payloads", () => {
    expect(sanitizeDraft(null)).toEqual({});
    expect(sanitizeDraft("x")).toEqual({});
  });
});
