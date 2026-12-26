const mockGetToken = jest.fn().mockResolvedValue("token");

jest.mock("@clerk/expo", () => ({
  useAuth: () => ({ getToken: mockGetToken, userId: "user_1" }),
}));

jest.mock("../../api", () => ({
  ...jest.requireActual("../../api"),
  fetchSettings: jest.fn(),
  updateSettings: jest.fn(),
}));

jest.mock("@/features/children/api", () => ({
  ...jest.requireActual("@/features/children/api"),
  fetchChildren: jest.fn(),
}));

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HamsahThemeProvider } from "@/design/theme";
import { fetchChildren } from "@/features/children/api";
import { fetchSettings, updateSettings } from "../../api";
import { SettingsScreen } from "../SettingsScreen";

const mockFetchSettings = jest.mocked(fetchSettings);
const mockUpdateSettings = jest.mocked(updateSettings);
const mockFetchChildren = jest.mocked(fetchChildren);

jest.setTimeout(15000);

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

function mount(
  handlers: {
    onClose?: () => void;
    onEditChild?: (id: string) => void;
    onAddChild?: () => void;
  } = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <HamsahThemeProvider scheme="light">
        <SettingsScreen
          onClose={handlers.onClose ?? jest.fn()}
          onEditChild={handlers.onEditChild ?? jest.fn()}
          onAddChild={handlers.onAddChild ?? jest.fn()}
        />
      </HamsahThemeProvider>
    </QueryClientProvider>,
  );
  return handlers;
}

beforeEach(() => {
  mockFetchSettings.mockReset();
  mockUpdateSettings.mockReset();
  mockFetchChildren.mockReset();
});

describe("SettingsScreen", () => {
  it("shows a skeleton, then account email, theme, reminders, and children", async () => {
    mockFetchSettings.mockResolvedValue(settings);
    mockFetchChildren.mockResolvedValue({ items: [child] });
    mount();
    expect(screen.getByTestId("settings-skeleton")).toBeTruthy();
    expect(await screen.findByTestId("account-email")).toBeTruthy();
    expect(screen.getByText("parent@example.com")).toBeTruthy();
    expect(screen.getByTestId("theme-system")).toBeTruthy();
    expect(screen.getByTestId("reminder-switch")).toBeTruthy();
    expect(screen.getByTestId("quiet-hours-value")).toBeTruthy();
    expect(screen.getByTestId(`child-row-${child.childId}`)).toBeTruthy();
    expect(screen.queryByTestId("export-data")).toBeNull();
    expect(screen.queryByTestId("delete-all")).toBeNull();
  });

  it("shows a retryable load error", async () => {
    mockFetchSettings.mockRejectedValue(new Error("down"));
    mockFetchChildren.mockResolvedValue({ items: [] });
    mount();
    expect(await screen.findByTestId("settings-load-error")).toBeTruthy();
    mockFetchSettings.mockResolvedValue(settings);
    fireEvent.press(screen.getByTestId("settings-retry"));
    expect(await screen.findByTestId("account-email")).toBeTruthy();
  });

  it("hides the email row when the account email is null", async () => {
    mockFetchSettings.mockResolvedValue({
      ...settings,
      account: { email: null },
    });
    mockFetchChildren.mockResolvedValue({ items: [] });
    mount();
    expect(await screen.findByTestId("theme-system")).toBeTruthy();
    expect(screen.queryByTestId("account-email")).toBeNull();
  });

  it("saves theme changes immediately", async () => {
    mockFetchSettings.mockResolvedValue(settings);
    mockFetchChildren.mockResolvedValue({ items: [] });
    mockUpdateSettings.mockResolvedValue({ ...settings, theme: "dark" });
    mount();
    fireEvent.press(await screen.findByTestId("theme-dark"));
    await waitFor(() =>
      expect(mockUpdateSettings).toHaveBeenCalledWith(expect.any(Function), {
        theme: "dark",
      }),
    );
  });

  it("disables channel and quiet hours while reminders are off", async () => {
    mockFetchSettings.mockResolvedValue({
      ...settings,
      reminders: { ...settings.reminders, checkInReminderEnabled: false },
    });
    mockFetchChildren.mockResolvedValue({ items: [] });
    mockUpdateSettings.mockResolvedValue({
      ...settings,
      reminders: { ...settings.reminders, checkInReminderEnabled: false },
    });
    mount();
    expect(await screen.findByTestId("channel-local")).toBeTruthy();
    expect(
      screen.getByTestId("channel-local").props.accessibilityState,
    ).toMatchObject({
      disabled: true,
    });
    expect(
      screen.getByTestId("quiet-2100").props.accessibilityState,
    ).toMatchObject({
      disabled: true,
    });
  });

  it("rolls back only the failed field and shows a save error", async () => {
    mockFetchSettings.mockResolvedValue(settings);
    mockFetchChildren.mockResolvedValue({ items: [] });
    mockUpdateSettings.mockRejectedValue(new Error("save failed"));
    mount();
    fireEvent.press(await screen.findByTestId("theme-dark"));
    expect(await screen.findByTestId("settings-save-error")).toBeTruthy();
    await waitFor(() =>
      expect(
        screen.getByTestId("theme-system").props.accessibilityState,
      ).toMatchObject({
        checked: true,
      }),
    );
  });

  it("opens the child editor and add child entries", async () => {
    mockFetchSettings.mockResolvedValue(settings);
    mockFetchChildren.mockResolvedValue({ items: [child] });
    const handlers = mount({
      onEditChild: jest.fn(),
      onAddChild: jest.fn(),
    });
    fireEvent.press(await screen.findByTestId(`edit-child-${child.childId}`));
    expect(handlers.onEditChild).toHaveBeenCalledWith(child.childId);
    fireEvent.press(screen.getByTestId("settings-add-child"));
    expect(handlers.onAddChild).toHaveBeenCalled();
  });

  it("hides add child at five children", async () => {
    mockFetchSettings.mockResolvedValue(settings);
    mockFetchChildren.mockResolvedValue({
      items: Array.from({ length: 5 }, (_, index) => ({
        childId: `123e4567-e89b-42d3-a456-42661417400${index}`,
        firstName: `طفل ${index}`,
        ageYears: 4 as const,
      })),
    });
    mount();
    expect(await screen.findByTestId("child-limit")).toBeTruthy();
    expect(screen.queryByTestId("settings-add-child")).toBeNull();
  });
});
