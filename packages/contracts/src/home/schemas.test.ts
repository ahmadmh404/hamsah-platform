import {
  ActiveSituationSchema,
  BehaviorTypeSchema,
  CheckInReminderSchema,
  HomeQuerySchema,
  HomeResponseSchema,
  RecentSituationSchema,
  TriggerContextSchema,
} from "./schemas";

const uuid = "123e4567-e89b-42d3-a456-426614174000";
const childId = "123e4567-e89b-42d3-a456-4266141740aa";

const firstRun = {
  isFirstRun: true,
  selectedChildId: null,
  activeSituation: null,
  checkIn: null,
  recent: [],
};

describe("home contracts", () => {
  it("accepts the explicit first run aggregate and rejects extra fields", () => {
    expect(() => HomeResponseSchema.parse(firstRun)).not.toThrow();
    expect(
      HomeResponseSchema.safeParse({ ...firstRun, parentId: "private" })
        .success,
    ).toBe(false);
    expect(HomeResponseSchema.safeParse({ isFirstRun: "yes" }).success).toBe(
      false,
    );
  });

  it("caps recent situations at three", () => {
    const recent = Array.from({ length: 4 }, () => ({
      conversationId: uuid,
      triggerContext: "sleep" as const,
      behaviorType: "stall_bedtime" as const,
      createdAt: "2024-01-01T00:00:00.000Z",
    }));
    expect(
      HomeResponseSchema.safeParse({ ...firstRun, isFirstRun: false, recent })
        .success,
    ).toBe(false);
  });

  it("accepts a strict active situation and rejects unknown keys", () => {
    const active = {
      conversationId: uuid,
      childFirstName: "ليلى",
      triggerContext: "sleep" as const,
      behaviorType: "stall_bedtime" as const,
      state: "guidance_ready" as const,
      storyStatus: "ready" as const,
      createdAt: "2024-01-01T00:00:00.000Z",
    };
    expect(ActiveSituationSchema.safeParse(active).success).toBe(true);
    expect(
      ActiveSituationSchema.safeParse({ ...active, parentId: "private" })
        .success,
    ).toBe(false);
    expect(
      ActiveSituationSchema.safeParse({ ...active, state: "open" }).success,
    ).toBe(false);
  });

  it("validates the check-in reminder shape and ids", () => {
    const reminder = {
      conversationId: uuid,
      childFirstName: null,
      triggerContext: "food" as const,
      dueAt: "2024-01-01T00:00:00.000Z",
    };
    expect(CheckInReminderSchema.safeParse(reminder).success).toBe(true);
    expect(
      CheckInReminderSchema.safeParse({ ...reminder, conversationId: "nope" })
        .success,
    ).toBe(false);
    expect(
      CheckInReminderSchema.safeParse({ ...reminder, extra: true }).success,
    ).toBe(false);
  });

  it("validates the recent situation shape", () => {
    expect(
      RecentSituationSchema.safeParse({
        conversationId: uuid,
        triggerContext: "transition",
        behaviorType: "refuse_instruction",
        createdAt: "2024-01-01T00:00:00.000Z",
      }).success,
    ).toBe(true);
    expect(
      RecentSituationSchema.safeParse({
        conversationId: uuid,
        triggerContext: "unknown",
        behaviorType: "stall_bedtime",
        createdAt: "2024-01-01T00:00:00.000Z",
      }).success,
    ).toBe(false);
  });

  it("accepts only a uuid childId query and rejects unknown query keys", () => {
    expect(HomeQuerySchema.safeParse({ childId }).success).toBe(true);
    expect(HomeQuerySchema.safeParse({}).success).toBe(true);
    expect(HomeQuerySchema.safeParse({ childId: "not-a-uuid" }).success).toBe(
      false,
    );
    expect(
      HomeQuerySchema.safeParse({ childId, parentId: "private" }).success,
    ).toBe(false);
  });

  it("enumerates the allowed trigger contexts and behaviors", () => {
    expect(TriggerContextSchema.safeParse("play").success).toBe(true);
    expect(TriggerContextSchema.safeParse("unknown").success).toBe(false);
    expect(BehaviorTypeSchema.safeParse("stall_bedtime").success).toBe(true);
    expect(BehaviorTypeSchema.safeParse("unknown").success).toBe(false);
  });
});
