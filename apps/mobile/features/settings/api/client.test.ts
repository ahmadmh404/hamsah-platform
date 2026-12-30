import { fetchSettings, updateSettings } from "./client";

const settings = {
  account: { email: "parent@example.com" },
  theme: "system",
  reminders: {
    checkInReminderEnabled: true,
    channel: "local",
    quietHours: { start: "21:00", end: "07:00" },
  },
};

describe("settings API client", () => {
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

  it("reads settings", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => settings,
    }) as jest.Mock;
    await expect(
      fetchSettings(jest.fn().mockResolvedValue("token")),
    ).resolves.toEqual(settings);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "https://api.example.test/api/settings",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("patches settings with a partial body", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ...settings, theme: "dark" }),
    }) as jest.Mock;
    await expect(
      updateSettings(jest.fn().mockResolvedValue("token"), { theme: "dark" }),
    ).resolves.toMatchObject({ theme: "dark" });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "https://api.example.test/api/settings",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ theme: "dark" }),
      }),
    );
  });

  it("rejects an empty or invalid patch before calling the API", async () => {
    globalThis.fetch = jest.fn() as jest.Mock;
    expect(() =>
      updateSettings(jest.fn().mockResolvedValue("token"), {}),
    ).toThrow("At least one settings field must be updated");
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
});
