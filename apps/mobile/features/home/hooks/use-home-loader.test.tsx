import type { ReactNode } from "react";
import { renderHook, waitFor, act } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/request";
import { fetchChildren, fetchHome } from "../api";
import { fetchIntakeDraft } from "@/features/intake/api";
import { useHomeLoader } from "./use-home-loader";

jest.mock("../api", () => ({
  ...jest.requireActual("../api"),
  fetchChildren: jest.fn(),
  fetchHome: jest.fn(),
}));

jest.mock("@/features/intake/api", () => ({
  ...jest.requireActual("@/features/intake/api"),
  fetchIntakeDraft: jest.fn(),
}));

const mockFetchChildren = jest.mocked(fetchChildren);
const mockFetchHome = jest.mocked(fetchHome);
const mockFetchIntakeDraft = jest.mocked(fetchIntakeDraft);
const getToken = jest.fn().mockResolvedValue("token");

const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
};
const returningHome = {
  isFirstRun: false,
  selectedChildId: child.childId,
  activeSituation: null,
  checkIn: null,
  recent: [],
};

jest.setTimeout(15000);

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

beforeEach(() => {
  mockFetchChildren.mockReset();
  mockFetchHome.mockReset();
  mockFetchIntakeDraft.mockReset();
  mockFetchIntakeDraft.mockResolvedValue({ draft: null });
});

describe("useHomeLoader", () => {
  it("loads children, then the selected child's Home, and reaches ready", async () => {
    mockFetchChildren.mockResolvedValue({ items: [child] });
    mockFetchHome.mockResolvedValue(returningHome);

    const { wrapper } = makeWrapper();
    const { result } = renderHook(
      () =>
        useHomeLoader({
          signedIn: true,
          sessionKey: "user_1",
          getToken,
          selectedChildId: null,
          snoozedCheckInIds: new Set(),
        }),
      { wrapper },
    );
    expect(result.current.state.type).toBe("loading");

    await waitFor(() => expect(result.current.state.type).toBe("ready"));
    expect(mockFetchHome).toHaveBeenCalledWith(
      expect.any(Function),
      child.childId,
    );
  });

  it("shows first_run when there are no children and does not fetch Home", async () => {
    mockFetchChildren.mockResolvedValue({ items: [] });

    const { wrapper } = makeWrapper();
    const { result } = renderHook(
      () =>
        useHomeLoader({
          signedIn: true,
          sessionKey: "user_1",
          getToken,
          selectedChildId: null,
          snoozedCheckInIds: new Set(),
        }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.state.type).toBe("first_run"));
    expect(mockFetchHome).not.toHaveBeenCalled();
  });

  it("maps a children failure to children_error and a Home failure to home_error", async () => {
    mockFetchChildren.mockRejectedValue(new ApiError("internal", "x", 500));
    const childrenFail = makeWrapper();
    const first = renderHook(
      () =>
        useHomeLoader({
          signedIn: true,
          sessionKey: "user_1",
          getToken,
          selectedChildId: null,
          snoozedCheckInIds: new Set(),
        }),
      { wrapper: childrenFail.wrapper },
    );
    await waitFor(() =>
      expect(first.result.current.state.type).toBe("children_error"),
    );

    mockFetchChildren.mockReset();
    mockFetchChildren.mockResolvedValue({ items: [child] });
    mockFetchHome.mockRejectedValue(new ApiError("internal", "x", 500));
    const homeFail = makeWrapper();
    const second = renderHook(
      () =>
        useHomeLoader({
          signedIn: true,
          sessionKey: "user_1",
          getToken,
          selectedChildId: null,
          snoozedCheckInIds: new Set(),
        }),
      { wrapper: homeFail.wrapper },
    );
    await waitFor(() =>
      expect(second.result.current.state.type).toBe("home_error"),
    );
  });

  it("retries a failed Home request and recovers", async () => {
    mockFetchChildren.mockResolvedValue({ items: [child] });
    mockFetchHome
      .mockRejectedValueOnce(new ApiError("internal", "x", 500))
      .mockResolvedValueOnce(returningHome);

    const { wrapper } = makeWrapper();
    const { result } = renderHook(
      () =>
        useHomeLoader({
          signedIn: true,
          sessionKey: "user_1",
          getToken,
          selectedChildId: null,
          snoozedCheckInIds: new Set(),
        }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.state.type).toBe("home_error"));

    act(() => {
      result.current.retryHome();
    });
    await waitFor(() => expect(result.current.state.type).toBe("ready"));
  });

  it("flags unauthorized when a query fails with unauthenticated", async () => {
    mockFetchChildren.mockRejectedValue(
      new ApiError("unauthenticated", "x", 401),
    );

    const { wrapper } = makeWrapper();
    const { result } = renderHook(
      () =>
        useHomeLoader({
          signedIn: true,
          sessionKey: "user_1",
          getToken,
          selectedChildId: null,
          snoozedCheckInIds: new Set(),
        }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.unauthorized).toBe(true));
  });
});
