import { renderHook, waitFor, act } from "@testing-library/react-native";
import { fetchChildren } from "@/features/children/api";
import { fetchSettings } from "../api";
import { useSettingsLoader } from "./use-settings-loader";

jest.mock("../api", () => ({
  ...jest.requireActual("../api"),
  fetchSettings: jest.fn(),
}));

jest.mock("@/features/children/api", () => ({
  ...jest.requireActual("@/features/children/api"),
  fetchChildren: jest.fn(),
}));

const mockFetchSettings = jest.mocked(fetchSettings);
const mockFetchChildren = jest.mocked(fetchChildren);
const getToken = jest.fn().mockResolvedValue("token");

const settings = {
  account: { email: "parent@example.com" },
  theme: "system" as const,
  reminders: {
    checkInReminderEnabled: true,
    channel: "local" as const,
    quietHours: { start: "21:00", end: "07:00" },
  },
};
const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
};

jest.setTimeout(15000);

beforeEach(() => {
  mockFetchSettings.mockReset();
  mockFetchChildren.mockReset();
});

describe("useSettingsLoader", () => {
  it("loads settings and children together and becomes ready", async () => {
    mockFetchSettings.mockResolvedValue(settings);
    mockFetchChildren.mockResolvedValue({ items: [child] });

    const { result } = renderHook(() => useSettingsLoader(getToken));
    expect(result.current.phase).toEqual({ kind: "loading" });

    await waitFor(() =>
      expect(result.current.phase).toEqual({
        kind: "ready",
        settings,
        children: [child],
      }),
    );
  });

  it("becomes load_error when either request fails", async () => {
    mockFetchSettings.mockRejectedValue(new Error("down"));
    mockFetchChildren.mockResolvedValue({ items: [] });

    const { result } = renderHook(() => useSettingsLoader(getToken));
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "load_error" }),
    );
  });

  it("retries after an error and recovers", async () => {
    mockFetchSettings
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce(settings);
    mockFetchChildren.mockResolvedValue({ items: [child] });

    const { result } = renderHook(() => useSettingsLoader(getToken));
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "load_error" }),
    );

    act(() => {
      result.current.retry();
    });
    await waitFor(() =>
      expect(result.current.phase).toEqual({
        kind: "ready",
        settings,
        children: [child],
      }),
    );
    expect(mockFetchSettings).toHaveBeenCalledTimes(2);
  });
});
