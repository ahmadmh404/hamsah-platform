const mockAuthState: {
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null;
} = {
  isLoaded: true,
  isSignedIn: true,
  userId: "user_1",
};
const mockToken = jest.fn().mockResolvedValue("token");

jest.mock("@clerk/expo", () => ({
  useAuth: () => ({ ...mockAuthState, getToken: mockToken }),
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
import { ApiError } from "@/lib/api/request";
import HomeScreen from "./HomeScreen";

const mockChildren = jest.mocked(fetchChildren);
const mockHome = jest.mocked(fetchHome);

const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
};

const childrenResponse: ChildrenListResponse = { items: [child] };

const returningHome: HomeResponse = {
  isFirstRun: false,
  selectedChildId: child.childId,
  activeSituation: {
    conversationId: "123e4567-e89b-42d3-a456-426614174100",
    childFirstName: "ليلى",
    triggerContext: "sleep",
    behaviorType: "stall_bedtime",
    state: "story_ready",
    storyStatus: null,
    createdAt: "2026-12-20T10:00:00.000Z",
  },
  checkIn: null,
  recent: [],
};

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
}

function mount(queryClient: QueryClient) {
  const ui = () => (
    <QueryClientProvider client={queryClient}>
      <HamsahThemeProvider scheme="light">
        <HomeScreen />
      </HamsahThemeProvider>
    </QueryClientProvider>
  );
  const result = render(ui());
  return { queryClient, ...result, ui };
}

// React Query schedules fetches on microtasks; give the RN Testing Library
// default waitFor timeout headroom on cold caches.
jest.setTimeout(15000);

beforeEach(() => {
  mockAuthState.isLoaded = true;
  mockAuthState.isSignedIn = true;
  mockAuthState.userId = "user_1";
  mockChildren.mockReset();
  mockHome.mockReset();
});

describe("HomeScreen", () => {
  it("loads children then the selected child's Home", async () => {
    mockChildren.mockResolvedValue(childrenResponse);
    mockHome.mockResolvedValue(returningHome);

    const { queryClient } = mount(makeQueryClient());
    expect(await screen.findByTestId("child-switcher")).toBeTruthy();
    await waitFor(() => expect(mockHome).toHaveBeenCalledTimes(1));
    expect(await screen.findByTestId("active-situation-card")).toBeTruthy();
    expect(mockHome).toHaveBeenCalledTimes(1);
    expect(mockHome).toHaveBeenCalledWith(expect.any(Function), child.childId);
    expect(queryClient.getQueryData(["home", "user_1", child.childId])).toBe(
      returningHome,
    );
  });

  it("renders first-run without requesting Home when there are no children", async () => {
    mockChildren.mockResolvedValue({ items: [] });

    mount(makeQueryClient());
    expect(await screen.findByTestId("home-first-run")).toBeTruthy();
    expect(mockHome).not.toHaveBeenCalled();
  });

  it("shows add child and settings entry points when children exist", async () => {
    mockChildren.mockResolvedValue(childrenResponse);
    mockHome.mockResolvedValue(returningHome);

    mount(makeQueryClient());
    expect(await screen.findByTestId("add-child-chip")).toBeTruthy();
    expect(screen.getByTestId("settings-button")).toBeTruthy();
  });

  it("clears cached Home and child data when the user signs out", async () => {
    mockChildren.mockResolvedValue(childrenResponse);
    mockHome.mockResolvedValue(returningHome);

    const { queryClient, rerender, ui } = mount(makeQueryClient());
    await screen.findByTestId("active-situation-card");
    expect(queryClient.getQueryData(["children", "user_1"])).toBeDefined();

    mockAuthState.isSignedIn = false;
    mockAuthState.userId = null;
    rerender(ui());

    await waitFor(() =>
      expect(queryClient.getQueryData(["children", "user_1"])).toBeUndefined(),
    );
    expect(
      queryClient.getQueryData(["home", "user_1", child.childId]),
    ).toBeUndefined();
    expect(screen.queryByTestId("parent-home")).toBeNull();
  });

  it("renders nothing while the user is unauthenticated", () => {
    mockAuthState.isSignedIn = false;
    mount(makeQueryClient());
    expect(screen.queryByTestId("parent-home")).toBeNull();
    expect(mockChildren).not.toHaveBeenCalled();
  });

  it("retries Home with a fresh request and keeps child chips on failure", async () => {
    mockChildren.mockResolvedValue(childrenResponse);
    mockHome
      .mockRejectedValueOnce(new ApiError("internal", "خطأ", 500))
      .mockResolvedValueOnce(returningHome);

    mount(makeQueryClient());
    expect(await screen.findByTestId("home-error")).toBeTruthy();
    expect(screen.getByTestId(`child-chip-${child.childId}`)).toBeTruthy();

    fireEvent.press(screen.getByTestId("home-error-action"));
    expect(await screen.findByTestId("active-situation-card")).toBeTruthy();
  });
});
