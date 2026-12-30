import { renderHook, waitFor, act } from "@testing-library/react-native";
import { ApiError } from "@/lib/api/request";
import { startGateChallenge } from "../api";
import { useParentGateLoader } from "./use-parent-gate-loader";

jest.mock("../api", () => ({
  ...jest.requireActual("../api"),
  startGateChallenge: jest.fn(),
}));

const mockStart = jest.mocked(startGateChallenge);
const getToken = jest.fn().mockResolvedValue("token");

const challenge = {
  challengeId: "123e4567-e89b-42d3-a456-426614174000",
  prompt: "اضغط على الرقم ثلاثة وعشرين",
  choices: ["ثلاثة", "أربعة", "عشرة", "خمسة عشر", "عشرون", "ثلاثة وعشرون"],
  attemptsRemaining: 3,
  cooldownSecondsRemaining: 0,
};

jest.setTimeout(15000);

beforeEach(() => {
  mockStart.mockReset();
});

describe("useParentGateLoader", () => {
  it("stays loading while the dialog is inactive and never fetches", () => {
    const { result } = renderHook(() =>
      useParentGateLoader({ active: false, getToken, attempt: 0 }),
    );
    expect(result.current.phase).toEqual({ kind: "loading" });
    expect(mockStart).not.toHaveBeenCalled();
  });

  it("loads the challenge when active and becomes ready", async () => {
    mockStart.mockResolvedValue(challenge);
    const { result } = renderHook(() =>
      useParentGateLoader({ active: true, getToken, attempt: 0 }),
    );
    await waitFor(() =>
      expect(result.current.phase).toEqual({
        kind: "ready",
        challenge,
        cooldownSeconds: null,
      }),
    );
  });

  it("maps a gate_cooldown answer to a ready phase with its seconds", async () => {
    mockStart.mockRejectedValue(
      new ApiError("gate_cooldown", "wait", 429, {
        cooldownSecondsRemaining: "42",
      }),
    );
    const { result } = renderHook(() =>
      useParentGateLoader({ active: true, getToken, attempt: 0 }),
    );
    await waitFor(() =>
      expect(result.current.phase).toEqual({
        kind: "ready",
        challenge: {
          challengeId: "",
          prompt: "",
          choices: [],
          attemptsRemaining: 0,
          cooldownSecondsRemaining: 42,
        },
        cooldownSeconds: 42,
      }),
    );
  });

  it("treats any other failure as load_error and retries", async () => {
    mockStart
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce(challenge);
    const { result } = renderHook(() =>
      useParentGateLoader({ active: true, getToken, attempt: 0 }),
    );
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "load_error" }),
    );

    act(() => {
      result.current.retry();
    });
    await waitFor(() =>
      expect(result.current.phase).toEqual({
        kind: "ready",
        challenge,
        cooldownSeconds: null,
      }),
    );
    expect(mockStart).toHaveBeenCalledTimes(2);
  });

  it("fetches a fresh challenge when attempt changes", async () => {
    mockStart.mockResolvedValue(challenge);
    const { result, rerender } = renderHook(
      ({ attempt }: { attempt: number }) =>
        useParentGateLoader({ active: true, getToken, attempt }),
      { initialProps: { attempt: 0 } },
    );
    await waitFor(() => expect(result.current.phase.kind).toBe("ready"));

    rerender({ attempt: 1 });
    await waitFor(() => expect(mockStart).toHaveBeenCalledTimes(2));
  });
});
