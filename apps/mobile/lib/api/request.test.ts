import { ApiError } from "./request";
import { fetchChildren, fetchHome } from "@/features/home/api";
import {
  deleteIntakeDraft,
  fetchIntakeDraft,
  saveIntakeDraft,
  submitIntake,
} from "@/features/intake/api";
import {
  createChild,
  deleteChild,
  fetchChild,
  updateChild,
} from "@/features/children/api";
import { fetchSettings, updateSettings } from "@/features/settings/api";
import {
  startGateChallenge,
  verifyGateChallenge,
} from "@/features/parent-gate/api";

/**
 * AC-3 of spec 0009: every feature client lets the shared request helper
 * throw the same `ApiError` type, so a caller catches one shape everywhere.
 */
describe("feature API clients share one ApiError shape", () => {
  const originalFetch = globalThis.fetch;
  const originalBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  const childId = "123e4567-e89b-42d3-a456-426614174000";
  const challengeId = "123e4567-e89b-42d3-a456-4266141740aa";

  function unauthorizedFetch() {
    return jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({
        error: { code: "unauthenticated", message_ar: "مطلوب تسجيل الدخول" },
      }),
    }) as jest.Mock;
  }

  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.example.test";
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env.EXPO_PUBLIC_API_BASE_URL = originalBaseUrl;
    jest.clearAllMocks();
  });

  const calls: Array<[string, () => Promise<unknown>]> = [
    ["home.fetchHome", () => fetchHome(jest.fn().mockResolvedValue("t"))],
    [
      "home.fetchChildren",
      () => fetchChildren(jest.fn().mockResolvedValue("t")),
    ],
    [
      "intake.fetchIntakeDraft",
      () => fetchIntakeDraft(jest.fn().mockResolvedValue("t"), childId),
    ],
    [
      "intake.saveIntakeDraft",
      () =>
        saveIntakeDraft(jest.fn().mockResolvedValue("t"), childId, {
          ageAtSituation: 4,
          triggerContext: "sleep",
          behaviorType: "stall_bedtime",
          parentReactions: ["yelled"],
          safetySignals: ["none"],
        }),
    ],
    [
      "intake.deleteIntakeDraft",
      () => deleteIntakeDraft(jest.fn().mockResolvedValue("t"), childId),
    ],
    [
      "intake.submitIntake",
      () =>
        submitIntake(jest.fn().mockResolvedValue("t"), childId, {
          ageAtSituation: 4,
          triggerContext: "sleep",
          behaviorType: "stall_bedtime",
          parentReactions: ["yelled"],
          safetySignals: ["none"],
        }),
    ],
    [
      "children.fetchChild",
      () => fetchChild(jest.fn().mockResolvedValue("t"), childId),
    ],
    [
      "children.createChild",
      () =>
        createChild(jest.fn().mockResolvedValue("t"), {
          firstName: "ليلى",
          ageYears: 4,
          gender: "girl",
        }),
    ],
    [
      "children.updateChild",
      () =>
        updateChild(jest.fn().mockResolvedValue("t"), childId, { ageYears: 5 }),
    ],
    [
      "children.deleteChild",
      () => deleteChild(jest.fn().mockResolvedValue("t"), childId, "gate"),
    ],
    [
      "settings.fetchSettings",
      () => fetchSettings(jest.fn().mockResolvedValue("t")),
    ],
    [
      "settings.updateSettings",
      () => updateSettings(jest.fn().mockResolvedValue("t"), { theme: "dark" }),
    ],
    [
      "parent-gate.startGateChallenge",
      () => startGateChallenge(jest.fn().mockResolvedValue("t")),
    ],
    [
      "parent-gate.verifyGateChallenge",
      () =>
        verifyGateChallenge(jest.fn().mockResolvedValue("t"), challengeId, 0),
    ],
  ];

  it.each(calls)(
    "%s rejects with the shared ApiError type",
    async (_name, call) => {
      globalThis.fetch = unauthorizedFetch();

      await expect(call()).rejects.toBeInstanceOf(ApiError);
    },
  );
});
