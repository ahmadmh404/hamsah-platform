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
  fetchIntakeDraft: jest.fn(),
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
import { fetchIntakeDraft } from "@/features/intake/api";
import HomeScreen from "./HomeScreen";

jest.setTimeout(15000);
const mockChildren = jest.mocked(fetchChildren);
const mockHome = jest.mocked(fetchHome);
const mockDraft = jest.mocked(fetchIntakeDraft);

const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
};
const childrenResponse: ChildrenListResponse = { items: [child] };
const situationId = "123e4567-e89b-42d3-a456-426614174100";
const recentId = "123e4567-e89b-42d3-a456-426614174201";

const home: HomeResponse = {
  isFirstRun: false,
  selectedChildId: child.childId,
  activeSituation: {
    conversationId: situationId,
    childFirstName: "ليلى",
    triggerContext: "sleep",
    behaviorType: "stall_bedtime",
    state: "story_ready",
    storyStatus: null,
    createdAt: "2026-12-20T10:00:00.000Z",
  },
  checkIn: null,
  recent: [
    {
      conversationId: recentId,
      triggerContext: "play",
      behaviorType: "hit",
      createdAt: "2026-12-19T10:00:00.000Z",
    },
  ],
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

describe("HomeScreen interactions", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockChildren.mockReset();
    mockHome.mockReset();
    mockDraft.mockReset();
    mockChildren.mockResolvedValue(childrenResponse);
    mockHome.mockResolvedValue(home);
    mockDraft.mockResolvedValue({ draft: null });
  });

  it("shows the resume card only when a draft exists and resumes with resume=1", async () => {
    mockDraft.mockResolvedValue({
      draft: { ageAtSituation: 4, triggerContext: "sleep" },
    });
    mount();
    expect(
      await screen.findByTestId("draft-resume-card", {}, { timeout: 10000 }),
    ).toBeTruthy();
    await waitFor(() => expect(mockDraft).toHaveBeenCalledTimes(1));
    fireEvent.press(screen.getByTestId("resume-draft-button"));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/(parent)/intake",
      params: { childId: child.childId, resume: "1" },
    });
  });

  it("hides the resume card when there is no draft", async () => {
    mount();
    await screen.findByTestId("active-situation-card", {}, { timeout: 10000 });
    await waitFor(() => expect(mockDraft).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("draft-resume-card")).toBeNull();
  });

  it("opens the active situation card in the situation route", async () => {
    mount();
    await screen.findByTestId("active-situation-card", {}, { timeout: 10000 });
    fireEvent.press(screen.getByTestId("open-situation-button"));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/(parent)/situation/[id]",
      params: { id: situationId },
    });
  });

  it("opens a recent situation row in the situation route", async () => {
    mount();
    await screen.findByTestId("earlier-situations", {}, { timeout: 10000 });
    fireEvent.press(screen.getByTestId(`earlier-situation-${recentId}`));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/(parent)/situation/[id]",
      params: { id: recentId },
    });
  });
});
