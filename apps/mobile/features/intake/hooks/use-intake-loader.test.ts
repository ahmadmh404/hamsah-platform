import { renderHook, waitFor } from "@testing-library/react-native";
import { useIntakeLoader } from "./use-intake-loader";
import type { IntakeGateway } from "../types";

const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "آدم",
  ageYears: 4 as const,
};

function makeGateway(overrides: Partial<IntakeGateway> = {}): IntakeGateway {
  return {
    loadDraft: jest.fn().mockResolvedValue(null),
    saveDraft: jest.fn().mockResolvedValue(undefined),
    deleteDraft: jest.fn().mockResolvedValue(undefined),
    submit: jest.fn().mockResolvedValue({
      conversationId: "123e4567-e89b-42d3-a456-426614174100",
      state: "safety_screening",
      next: "safety_screen",
    }),
    ...overrides,
  };
}

describe("useIntakeLoader", () => {
  it("resumes the saved draft when fresh is not set", async () => {
    const saved = {
      ageAtSituation: 4 as const,
      triggerContext: "sleep" as const,
    };
    const gateway = makeGateway({
      loadDraft: jest.fn().mockResolvedValue(saved),
    });
    const { result } = renderHook(() => useIntakeLoader({ child, gateway }));
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "ready", saved }),
    );
    expect(gateway.deleteDraft).not.toHaveBeenCalled();
  });

  it("a fresh start ignores the saved draft and drops it", async () => {
    const gateway = makeGateway({
      loadDraft: jest
        .fn()
        .mockResolvedValue({ ageAtSituation: 4, triggerContext: "sleep" }),
    });
    const { result } = renderHook(() =>
      useIntakeLoader({ child, gateway, fresh: true }),
    );
    await waitFor(() =>
      expect(result.current.phase).toEqual({ kind: "ready", saved: null }),
    );
    expect(gateway.loadDraft).not.toHaveBeenCalled();
    expect(gateway.deleteDraft).toHaveBeenCalledTimes(1);
  });
});
