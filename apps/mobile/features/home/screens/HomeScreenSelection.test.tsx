const mockAuthState: {
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null;
  getToken: jest.Mock;
} = {
  isLoaded: true,
  isSignedIn: true,
  userId: "user_1",
  getToken: jest.fn().mockResolvedValue("token"),
};

jest.mock("@clerk/expo", () => ({
  useAuth: () => ({ ...mockAuthState }),
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));

jest.mock("../api", () => ({
  ...jest.requireActual("../api"),
  fetchChildren: jest.fn(),
  fetchHome: jest.fn(),
}));

jest.mock("@/features/intake/api", () => ({
  ...jest.requireActual("@/features/intake/api"),
  fetchIntakeDraft: jest.fn().mockResolvedValue({ draft: null }),
}));

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HamsahThemeProvider } from "@/design/theme";
import type { ChildrenListResponse, HomeResponse } from "@hamsa/contracts";
import { fetchChildren, fetchHome } from "../api";
import HomeScreen from "./HomeScreen";

jest.setTimeout(15000);
const mockChildren = jest.mocked(fetchChildren);
const mockHome = jest.mocked(fetchHome);

const layla = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
};
const adam = {
  childId: "123e4567-e89b-42d3-a456-426614174001",
  firstName: "آدم",
  ageYears: 3 as const,
};
const childrenResponse: ChildrenListResponse = { items: [layla, adam] };

function homeFor(childId: string): HomeResponse {
  return {
    isFirstRun: false,
    selectedChildId: childId,
    activeSituation: null,
    checkIn: null,
    recent: [],
  };
}

function mount() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  const ui = () => (
    <QueryClientProvider client={queryClient}>
      <HamsahThemeProvider scheme="light">
        <HomeScreen />
      </HamsahThemeProvider>
    </QueryClientProvider>
  );
  return { queryClient, ui, ...render(ui()) };
}

beforeEach(() => {
  mockAuthState.isLoaded = true;
  mockAuthState.isSignedIn = true;
  mockAuthState.userId = "user_1";
  mockChildren.mockReset();
  mockHome.mockReset();
  mockChildren.mockResolvedValue(childrenResponse);
  mockHome.mockImplementation((_getToken, childId) =>
    Promise.resolve(homeFor(childId ?? layla.childId)),
  );
});

describe("HomeScreen selected child persistence", () => {
  it("remembers the selected child after a remount (returning from intake)", async () => {
    const first = mount();
    await screen.findByTestId(
      `child-chip-${layla.childId}`,
      {},
      { timeout: 10000 },
    );
    fireEvent.press(screen.getByTestId(`child-chip-${adam.childId}`));
    await waitFor(() =>
      expect(mockHome).toHaveBeenLastCalledWith(
        expect.any(Function),
        adam.childId,
      ),
    );
    expect(
      screen.getByTestId(`child-chip-${adam.childId}`).props.accessibilityState,
    ).toMatchObject({ selected: true });

    first.unmount();
    mockHome.mockClear();
    mount();

    await waitFor(() =>
      expect(mockHome).toHaveBeenCalledWith(expect.any(Function), adam.childId),
    );
    expect(
      screen.getByTestId(`child-chip-${adam.childId}`).props.accessibilityState,
    ).toMatchObject({ selected: true });
    expect(mockHome).not.toHaveBeenCalledWith(
      expect.any(Function),
      layla.childId,
    );
  });

  it("falls back to the first child when the stored id no longer exists", async () => {
    mockChildren.mockResolvedValueOnce({ items: [layla, adam] });
    const first = mount();
    await screen.findByTestId(
      `child-chip-${adam.childId}`,
      {},
      { timeout: 10000 },
    );
    fireEvent.press(screen.getByTestId(`child-chip-${adam.childId}`));
    await waitFor(() =>
      expect(mockHome).toHaveBeenLastCalledWith(
        expect.any(Function),
        adam.childId,
      ),
    );
    first.unmount();

    mockChildren.mockResolvedValueOnce({ items: [layla] });
    mockHome.mockClear();
    mount();
    await waitFor(() =>
      expect(mockHome).toHaveBeenCalledWith(
        expect.any(Function),
        layla.childId,
      ),
    );
  });

  it("still reaches ready when auth resolves after a signed-out first render", async () => {
    mockAuthState.isLoaded = false;
    mockAuthState.isSignedIn = false;
    mockAuthState.userId = null;
    const view = mount();

    mockAuthState.isLoaded = true;
    mockAuthState.isSignedIn = true;
    mockAuthState.userId = "user_1";
    view.rerender(view.ui());

    expect(
      await screen.findByTestId(
        `child-chip-${layla.childId}`,
        {},
        { timeout: 10000 },
      ),
    ).toBeTruthy();
    await waitFor(() =>
      expect(mockHome).toHaveBeenCalledWith(
        expect.any(Function),
        layla.childId,
      ),
    );
    // Home is fetched after the children, so the skeleton is still on screen
    // while the home query is in flight; wait for ready before asserting it is gone.
    await waitFor(() =>
      expect(screen.queryByTestId("home-loading")).toBeNull(),
    );
  });
});
