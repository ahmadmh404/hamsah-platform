const mockAuth: {
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null;
} = {
  isLoaded: true,
  isSignedIn: true,
  userId: "user_1",
};

jest.mock("@clerk/expo", () => ({
  useAuth: () => ({
    ...mockAuth,
    getToken: jest.fn().mockResolvedValue("token"),
  }),
}));

jest.mock("@/features/settings/api", () => ({
  fetchSettings: jest.fn(),
}));

import { act, render, screen, waitFor } from "@testing-library/react-native";
import { Text } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHamsahTheme } from "@/design/theme";
import { fetchSettings } from "@/features/settings/api";
import { AppThemeProvider } from "../app-theme";
import { setSessionThemePreference } from "../app-theme-store";

const mockFetchSettings = jest.mocked(fetchSettings);

jest.setTimeout(15000);

function Probe() {
  const { scheme } = useHamsahTheme();
  return <Text testID="scheme">{scheme}</Text>;
}

function mount() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <AppThemeProvider>
        <Probe />
      </AppThemeProvider>
    </QueryClientProvider>,
  );
}

const settings = {
  account: { email: null },
  theme: "dark" as const,
  reminders: {
    checkInReminderEnabled: true,
    channel: "local" as const,
    quietHours: { start: "21:00", end: "07:00" },
  },
};

beforeEach(() => {
  mockAuth.isLoaded = true;
  mockAuth.isSignedIn = true;
  mockAuth.userId = "user_1";
  setSessionThemePreference(null);
  mockFetchSettings.mockReset();
});

describe("AppThemeProvider", () => {
  it("applies the saved theme preference app wide", async () => {
    mockFetchSettings.mockResolvedValue(settings);
    mount();
    await waitFor(() =>
      expect(screen.getByTestId("scheme").props.children).toBe("dark"),
    );
  });

  it("applies an in-session theme change at once", async () => {
    mockFetchSettings.mockResolvedValue({ ...settings, theme: "light" });
    mount();
    await waitFor(() =>
      expect(screen.getByTestId("scheme").props.children).toBe("light"),
    );
    act(() => {
      setSessionThemePreference("dark");
    });
    await waitFor(() =>
      expect(screen.getByTestId("scheme").props.children).toBe("dark"),
    );
  });

  it("falls back to the device scheme when signed out", async () => {
    mockAuth.isSignedIn = false;
    mockAuth.userId = null;
    mockFetchSettings.mockResolvedValue(settings);
    mount();
    await waitFor(() =>
      expect(screen.getByTestId("scheme").props.children).toBe("light"),
    );
    expect(mockFetchSettings).not.toHaveBeenCalled();
  });
});
