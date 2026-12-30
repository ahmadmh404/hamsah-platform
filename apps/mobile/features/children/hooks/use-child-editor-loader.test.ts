import { renderHook, waitFor, act } from "@testing-library/react-native";
import { ApiError } from "@/lib/api/request";
import { fetchChild } from "../api";
import { useChildEditorLoader } from "./use-child-editor-loader";

jest.mock("../api", () => ({
  ...jest.requireActual("../api"),
  fetchChild: jest.fn(),
}));

const mockFetchChild = jest.mocked(fetchChild);
const getToken = jest.fn().mockResolvedValue("token");
const childId = "123e4567-e89b-42d3-a456-426614174000";
const child = {
  childId,
  firstName: "ليلى",
  ageYears: 4 as const,
  gender: "girl" as const,
};

jest.setTimeout(15000);

beforeEach(() => {
  mockFetchChild.mockReset();
});

describe("useChildEditorLoader", () => {
  it("starts in add mode ready with no child and never fetches", () => {
    const { result } = renderHook(() => useChildEditorLoader(null, getToken));
    expect(result.current.phase).toEqual({ kind: "ready", child: null });
    expect(mockFetchChild).not.toHaveBeenCalled();
  });

  it("loads the child in edit mode and becomes ready", async () => {
    mockFetchChild.mockResolvedValue(child);
    const { result } = renderHook(() =>
      useChildEditorLoader(childId, getToken),
    );
    expect(result.current.phase).toEqual({ kind: "loading" });
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "ready", child }),
    );
    expect(mockFetchChild).toHaveBeenCalledWith(expect.any(Function), childId);
  });

  it("maps a not_found error to its own phase and other failures to load_error", async () => {
    mockFetchChild.mockRejectedValueOnce(new ApiError("not_found", "x", 404));
    const first = renderHook(() => useChildEditorLoader(childId, getToken));
    await waitFor(() =>
      expect(first.result.current.phase).toEqual({ kind: "not_found" }),
    );

    mockFetchChild.mockRejectedValueOnce(new ApiError("internal", "x", 500));
    const second = renderHook(() => useChildEditorLoader(childId, getToken));
    await waitFor(() =>
      expect(second.result.current.phase).toEqual({ kind: "load_error" }),
    );
  });

  it("retries after a load error and recovers", async () => {
    mockFetchChild
      .mockRejectedValueOnce(new ApiError("internal", "x", 500))
      .mockResolvedValueOnce(child);
    const { result } = renderHook(() =>
      useChildEditorLoader(childId, getToken),
    );
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "load_error" }),
    );

    act(() => {
      result.current.retry();
    });
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "ready", child }),
    );
    expect(mockFetchChild).toHaveBeenCalledTimes(2);
  });

  it("ignores a stale load response after unmount", async () => {
    let resolveLoad: (value: typeof child) => void = () => undefined;
    mockFetchChild.mockReturnValue(
      new Promise((resolve) => {
        resolveLoad = resolve;
      }),
    );
    const { unmount } = renderHook(() =>
      useChildEditorLoader(childId, getToken),
    );
    unmount();
    act(() => {
      resolveLoad(child);
    });
    expect(mockFetchChild).toHaveBeenCalledTimes(1);
  });
});
