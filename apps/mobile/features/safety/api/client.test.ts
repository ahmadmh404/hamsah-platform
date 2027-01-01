import { ApiError } from "@/lib/api/request";
import { fetchSafety, fetchSupportCard, isSafetyNotFound } from "./client";

const conversationId = "123e4567-e89b-42d3-a456-4266141740aa";
const token = jest.fn().mockResolvedValue("token");

const read = {
  conversationId,
  childId: "123e4567-e89b-42d3-a456-426614174000",
  state: "redirected" as const,
  safetyOutcome: "redirected" as const,
  reasonCategory: "safety_concern" as const,
  messageTemplateId: "safety_concern_v1",
  resources: [],
  canEditAnswers: true,
  childFirstName: "ليلى",
};

describe("safety API client", () => {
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

  it("loads the safety read through the shared request helper (AC-8)", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => read,
    });
    await expect(fetchSafety(token, conversationId)).resolves.toEqual(read);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/situations/${conversationId}`,
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("loads the support card on the OP-11 route (AC-9)", async () => {
    const card = {
      conversationId,
      reasonCategory: "safety_concern" as const,
      messageTemplateId: "safety_concern_v1",
      resources: [],
      canEditAnswers: true,
    };
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => card,
    });
    await expect(fetchSupportCard(token, conversationId)).resolves.toEqual(
      card,
    );
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/situations/${conversationId}/support`,
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("rejects an unexpected response shape against the strict contract (AC-8)", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ...read, optionalNote: "leak" }),
    });
    await expect(fetchSafety(token, conversationId)).rejects.toMatchObject({
      code: "internal",
    });
  });

  it("preserves the not_found error code on a 404 and recognizes it (AC-8)", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({
        error: { code: "not_found", message_ar: "لا يوجد هذا الموقف" },
      }),
    });
    await expect(fetchSafety(token, conversationId)).rejects.toMatchObject({
      code: "not_found",
      status: 404,
    });
  });

  it("recognizes a not_found ApiError only (AC-8)", () => {
    expect(isSafetyNotFound(new ApiError("not_found", "لا يوجد", 404))).toBe(
      true,
    );
    expect(isSafetyNotFound(new ApiError("internal", "خطأ", 500))).toBe(false);
    expect(isSafetyNotFound(new Error("network"))).toBe(false);
  });
});
