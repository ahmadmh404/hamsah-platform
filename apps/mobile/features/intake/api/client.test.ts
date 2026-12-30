import {
  deleteIntakeDraft,
  fetchIntakeDraft,
  saveIntakeDraft,
  submitIntake,
} from "./client";

const childId = "123e4567-e89b-42d3-a456-426614174000";
const conversationId = "123e4567-e89b-42d3-a456-4266141740aa";
const token = jest.fn().mockResolvedValue("token");

const fullDraft = {
  ageAtSituation: 4 as const,
  triggerContext: "sleep" as const,
  behaviorType: "stall_bedtime" as const,
  parentReactions: ["yelled" as const],
  safetySignals: ["none" as const],
};

describe("intake API client", () => {
  const originalFetch = globalThis.fetch;
  const originalBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.example.test";
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env.EXPO_PUBLIC_API_BASE_URL = originalBaseUrl;
    jest.clearAllMocks();
  });

  it("loads the draft through the shared request helper", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ draft: fullDraft }),
    });
    await expect(fetchIntakeDraft(token, childId)).resolves.toEqual({
      draft: fullDraft,
    });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/children/${childId}/intake-draft`,
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("saves the draft with PUT and validates the ok response", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    await expect(saveIntakeDraft(token, childId, fullDraft)).resolves.toEqual({
      ok: true,
    });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/children/${childId}/intake-draft`,
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify(fullDraft),
      }),
    );
  });

  it("deletes the draft with DELETE", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    await expect(deleteIntakeDraft(token, childId)).resolves.toEqual({
      ok: true,
    });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/children/${childId}/intake-draft`,
      expect.objectContaining({ method: "DELETE" }),
    );
  });

  it("submits the intake and returns the handoff shape", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        conversationId,
        state: "safety_screening",
        next: "safety_screen",
      }),
    });
    await expect(
      submitIntake(token, childId, { ...fullDraft, optionalNote: "نص" }),
    ).resolves.toEqual({
      conversationId,
      state: "safety_screening",
      next: "safety_screen",
    });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/children/${childId}/situations`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ ...fullDraft, optionalNote: "نص" }),
      }),
    );
  });

  it("preserves shared error codes and rejects a wrong response shape", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({
        error: { code: "not_found", message_ar: "لا يوجد هذا الطفل" },
      }),
    });
    await expect(fetchIntakeDraft(token, childId)).rejects.toMatchObject({
      code: "not_found",
      status: 404,
    });

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({
        error: { code: "rate_limited", message_ar: "طلبات كثيرة" },
      }),
    });
    await expect(submitIntake(token, childId, fullDraft)).rejects.toMatchObject(
      {
        code: "rate_limited",
        status: 429,
      },
    );

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ draft: { optionalNote: "leak" } }),
    });
    await expect(fetchIntakeDraft(token, childId)).rejects.toMatchObject({
      code: "internal",
    });
  });
});
