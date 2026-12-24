import { fetchChildren, fetchHome } from "./home";

const firstRun = {
  isFirstRun: true,
  selectedChildId: null,
  activeSituation: null,
  checkIn: null,
  recent: [],
};

describe("Home API client", () => {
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

  it("sends the Clerk token and validates the Home payload", async () => {
    const getToken = jest.fn().mockResolvedValue("session-token");
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => firstRun,
    }) as jest.Mock;

    await expect(fetchHome(getToken)).resolves.toEqual(firstRun);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "https://api.example.test/api/home",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer session-token",
        }),
      }),
    );
  });

  it("encodes the selected childId query and loads the children list", async () => {
    const getToken = jest.fn().mockResolvedValue("session-token");
    const childId = "123e4567-e89b-42d3-a456-426614174000";
    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => firstRun,
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ items: [] }),
      }) as jest.Mock;

    await fetchHome(getToken, childId);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/home?childId=${childId}`,
      expect.anything(),
    );

    await expect(fetchChildren(getToken)).resolves.toEqual({ items: [] });
    expect(globalThis.fetch).toHaveBeenLastCalledWith(
      "https://api.example.test/api/children",
      expect.anything(),
    );
  });

  it("refreshes the Clerk token once after an unauthorized response", async () => {
    const getToken = jest
      .fn()
      .mockResolvedValueOnce("old-token")
      .mockResolvedValueOnce("fresh-token");
    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => firstRun,
      }) as jest.Mock;

    await expect(fetchHome(getToken)).resolves.toEqual(firstRun);
    expect(getToken).toHaveBeenNthCalledWith(2, { skipCache: true });
    expect(globalThis.fetch).toHaveBeenLastCalledWith(
      "https://api.example.test/api/home",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer fresh-token",
        }),
      }),
    );
  });

  it("treats a missing token as unauthenticated without calling the API", async () => {
    globalThis.fetch = jest.fn() as jest.Mock;
    await expect(
      fetchHome(jest.fn().mockResolvedValue(null)),
    ).rejects.toMatchObject({ code: "unauthenticated", status: 401 });
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("normalizes malformed JSON in a successful response", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError("invalid JSON");
      },
    }) as jest.Mock;

    await expect(
      fetchHome(jest.fn().mockResolvedValue("token")),
    ).rejects.toMatchObject({
      code: "internal",
      message: "تعذر تحميل الصفحة الرئيسية",
      status: 200,
    });
  });

  it("uses the shared Arabic error contract", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({
        error: { code: "unauthenticated", message_ar: "مطلوب تسجيل الدخول" },
      }),
    }) as jest.Mock;

    await expect(
      fetchHome(jest.fn().mockResolvedValue("token")),
    ).rejects.toMatchObject({
      code: "unauthenticated",
      message: "مطلوب تسجيل الدخول",
      status: 401,
    });
  });

  it("rejects response payloads that violate the strict contract", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ isFirstRun: true, parentId: "private" }),
    }) as jest.Mock;

    await expect(
      fetchHome(jest.fn().mockResolvedValue("token")),
    ).rejects.toMatchObject({
      code: "internal",
      message: "تعذر تحميل الصفحة الرئيسية",
    });
  });
});
