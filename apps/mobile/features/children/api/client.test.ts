import { createChild, deleteChild, fetchChild, updateChild } from "./client";

const childId = "123e4567-e89b-42d3-a456-426614174000";
const child = {
  childId,
  firstName: "ليلى",
  ageYears: 4,
  gender: "girl",
};

describe("children API client", () => {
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

  it("loads a child by id", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => child,
    }) as jest.Mock;
    await expect(
      fetchChild(jest.fn().mockResolvedValue("token"), childId),
    ).resolves.toEqual(child);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/children/${childId}`,
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("creates a child with a POST body", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => child,
    }) as jest.Mock;
    await createChild(jest.fn().mockResolvedValue("token"), {
      firstName: "ليلى",
      ageYears: 4,
      gender: "girl",
    });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "https://api.example.test/api/children",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          firstName: "ليلى",
          ageYears: 4,
          gender: "girl",
        }),
        headers: expect.objectContaining({
          "Content-Type": "application/json",
        }),
      }),
    );
  });

  it("patches only the changed fields", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ...child, ageYears: 5 }),
    }) as jest.Mock;
    await updateChild(jest.fn().mockResolvedValue("token"), childId, {
      ageYears: 5,
    });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/children/${childId}`,
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ ageYears: 5 }),
      }),
    );
  });

  it("sends the gate token on delete and preserves the error code", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    }) as jest.Mock;
    await deleteChild(
      jest.fn().mockResolvedValue("token"),
      childId,
      "gate-token",
    );
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/children/${childId}`,
      expect.objectContaining({
        method: "DELETE",
        headers: expect.objectContaining({ "X-Gate-Token": "gate-token" }),
      }),
    );

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({
        error: {
          code: "conflict",
          message_ar: "لا يمكن إضافة أكثر من خمسة أطفال",
        },
      }),
    }) as jest.Mock;
    await expect(
      createChild(jest.fn().mockResolvedValue("token"), {
        firstName: "ليلى",
        ageYears: 4,
        gender: "girl",
      }),
    ).rejects.toMatchObject({ code: "conflict", status: 409 });
  });
});
