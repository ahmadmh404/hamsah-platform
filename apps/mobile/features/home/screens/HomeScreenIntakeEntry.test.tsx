const mockPush = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn(), back: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));

jest.mock("@clerk/expo", () => ({
  useAuth: () => ({
    isLoaded: true,
    isSignedIn: true,
    userId: "user_1",
    getToken: jest.fn().mockResolvedValue("token"),
  }),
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

const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
};
const childrenResponse: ChildrenListResponse = { items: [child] };
const emptyHome: HomeResponse = {
  isFirstRun: false,
  selectedChildId: child.childId,
  activeSituation: null,
  checkIn: null,
  recent: [],
};

function mount() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <HamsahThemeProvider scheme="light">
        <HomeScreen />
      </HamsahThemeProvider>
    </QueryClientProvider>,
  );
}

describe("HomeScreen intake entry", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockChildren.mockReset();
    mockHome.mockReset();
  });

  it("the bottom action bar navigates to intake for the selected child", async () => {
    mockChildren.mockResolvedValue(childrenResponse);
    mockHome.mockResolvedValue(emptyHome);
    mount();
    expect(
      await screen.findByTestId("home-empty", {}, { timeout: 10000 }),
    ).toBeTruthy();
    await waitFor(() => expect(mockHome).toHaveBeenCalledTimes(1));
    fireEvent.press(screen.getByTestId("new-situation-button"));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/(parent)/intake",
      params: { childId: child.childId, fresh: "1" },
    });
  });

  it("the empty state card action also starts intake", async () => {
    mockChildren.mockResolvedValue(childrenResponse);
    mockHome.mockResolvedValue(emptyHome);
    mount();
    expect(
      await screen.findByTestId("home-empty", {}, { timeout: 10000 }),
    ).toBeTruthy();
    await waitFor(() => expect(mockHome).toHaveBeenCalledTimes(1));
    fireEvent.press(screen.getByTestId("home-empty-action"));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/(parent)/intake",
      params: { childId: child.childId, fresh: "1" },
    });
  });
});
