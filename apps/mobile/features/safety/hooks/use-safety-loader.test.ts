import { act, renderHook, waitFor } from "@testing-library/react-native";
import { ApiError } from "@/lib/api/request";
import type { SafetyLoader, SafetyRead } from "../types";
import { useSafetyLoader } from "./use-safety-loader";

jest.setTimeout(15000);

const read: SafetyRead = {
  conversationId: "123e4567-e89b-42d3-a456-4266141740aa",
  childId: "123e4567-e89b-42d3-a456-426614174000",
  state: "redirected",
  safetyOutcome: "redirected",
  reasonCategory: "safety_concern",
  messageTemplateId: "safety_concern_v1",
  resources: [],
  canEditAnswers: true,
  childFirstName: "ليلى",
};

describe("useSafetyLoader", () => {
  it("loads the safety read and becomes ready with the built model (AC-16, AC-17)", async () => {
    const loader: SafetyLoader = jest.fn().mockResolvedValue(read);
    const { result } = renderHook(() =>
      useSafetyLoader({ conversationId: "c1", loader }),
    );
    expect(result.current.phase).toEqual({ kind: "loading" });
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "ready", read }),
    );
    expect(result.current.model.viewState).toBe("support");
  });

  it("becomes not_found on a 404 (AC-17)", async () => {
    const loader: SafetyLoader = jest
      .fn()
      .mockRejectedValue(new ApiError("not_found", "لا يوجد", 404));
    const { result } = renderHook(() =>
      useSafetyLoader({ conversationId: "c1", loader }),
    );
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "not_found" }),
    );
    expect(result.current.model.viewState).toBe("not_found");
  });

  it("becomes a retryable load error on any other failure and recovers on retry (AC-17)", async () => {
    const loader: SafetyLoader = jest
      .fn()
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce(read);
    const { result } = renderHook(() =>
      useSafetyLoader({ conversationId: "c1", loader }),
    );
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "load_error" }),
    );
    expect(result.current.model.viewState).toBe("error");

    act(() => {
      result.current.retry();
    });
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "ready", read }),
    );
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it("ignores a stale response after retry (AC-16)", async () => {
    let resolveFirst: (value: SafetyRead) => void = () => undefined;
    const loader: SafetyLoader = jest
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<SafetyRead>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockResolvedValueOnce({
        ...read,
        reasonCategory: "age_out_of_scope",
        messageTemplateId: "age_out_of_scope_v1",
      });
    const { result } = renderHook(() =>
      useSafetyLoader({ conversationId: "c1", loader }),
    );
    act(() => {
      result.current.retry();
    });
    await waitFor(() => expect(result.current.phase.kind).toBe("ready"));
    resolveFirst({ ...read, reasonCategory: "safety_concern" });
    await waitFor(() =>
      expect(result.current.model.viewState).toBe("fallback"),
    );
  });
});
