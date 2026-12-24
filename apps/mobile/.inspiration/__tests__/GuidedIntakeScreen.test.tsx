import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "../src/theme/ThemeProvider";
import { GuidedIntakeScreen } from "../src/screens/GuidedIntakeScreen";
import { createMockIntake } from "../src/data/mockIntake";
import { until } from "../test-utils/until";
import {
  createEmptyDraft,
  sanitizeDraft,
  toggleReaction,
  toggleSafetySignal,
  toSubmission,
  firstIncompleteStep,
} from "../src/utils/intakeRules";
import type {
  IntakeDraft,
  IntakeDraftSaver,
  IntakeScenarioKey,
  IntakeSubmitter,
} from "../src/types/intake";

// The mock services settle on real timers, outside act; silence that warning for this file.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = false;

jest.mock("@expo/vector-icons", () => ({ MaterialIcons: "MaterialIcons" }));

const FULL_DRAFT: Partial<IntakeDraft> = {
  triggerContext: "sleep",
  behaviorType: "stall_bedtime",
  parentReactions: ["yelled"],
  safetySignals: ["none"],
};

interface MountOptions {
  readonly initialDraft?: Partial<IntakeDraft>;
  readonly saveDraft?: IntakeDraftSaver;
  readonly submit?: IntakeSubmitter;
}

const mount = async (
  scenario: IntakeScenarioKey,
  options: MountOptions = {},
) => {
  const mock = createMockIntake(scenario);
  const h = { onExit: jest.fn(), onSubmitted: jest.fn() };
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider preference="light">
        <GuidedIntakeScreen
          child={mock.child}
          saveDraft={options.saveDraft ?? mock.saveDraft}
          submit={options.submit ?? mock.submit}
          initialDraft={options.initialDraft ?? mock.initialDraft}
          {...h}
        />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  return h;
};

const press = async (testID: string) => {
  await fireEvent.press(screen.getByTestId(testID));
};
const checked = (testID: string): boolean =>
  screen.getByTestId(testID).props.accessibilityState.checked === true;
const stepIs = (n: number): void => {
  expect(screen.getByTestId("step-progress").props.accessibilityLabel).toBe(
    `الخطوة ${n} من 5`,
  );
};
/** Waits until the step's card (not its skeleton) is on screen. */
const inStep = (n: 1 | 2 | 3 | 4 | 5): Promise<void> =>
  until(() => {
    stepIs(n);
    expect(
      screen.getByTestId(n === 5 ? "review-step" : `step-${n}`),
    ).toBeTruthy();
  });
const text = (value: string): void => {
  expect(screen.getByText(value)).toBeTruthy();
};

describe("GuidedIntakeScreen", () => {
  it("step 1: Next without a choice shows a calm message and does not save", async () => {
    const saveDraft = jest.fn().mockResolvedValue(undefined);
    await mount("default", { saveDraft });
    stepIs(1);
    await press("intake-primary-button");
    await until(() =>
      expect(screen.getByTestId("validation-error")).toBeTruthy(),
    );
    expect(saveDraft).not.toHaveBeenCalled();
    await press("option-play");
    expect(screen.queryByTestId("validation-error")).toBeNull();
  });

  it("step 1: back exits the wizard", async () => {
    const h = await mount("default");
    await press("intake-back-button");
    expect(h.onExit).toHaveBeenCalled();
  });

  it("age can be adjusted for this situation", async () => {
    await mount("default");
    text("العمر: 4 سنوات");
    await press("edit-age-button");
    await press("age-option-5");
    await until(() => text("العمر: 5 سنوات"));
  });

  it("happy path: five steps, summary, one submission with enums only", async () => {
    const submit = jest
      .fn()
      .mockResolvedValue({ outcome: "resolved", conversationId: "conv-x" });
    const saveDraft = jest.fn().mockResolvedValue(undefined);
    const h = await mount("default", { submit, saveDraft });

    await press("option-sleep");
    await press("intake-primary-button");
    await inStep(2);
    text("النوم · 4 سنوات");
    expect(screen.queryByTestId("option-hit")).toBeNull();
    expect(screen.getAllByTestId(/^option-/)).toHaveLength(3);
    await press("option-leave_bed");
    await press("intake-primary-button");
    await inStep(3);
    await press("option-yelled");
    await press("intake-primary-button");
    await inStep(4);
    await press("option-none");
    await press("intake-primary-button");
    await inStep(5);

    text("ملخص الموقف");
    text("الخروج من السرير");
    text("رفعت صوتي");
    text("لا شيء من هذا");
    text("آدم · 4 سنوات");
    expect(
      screen.getByText("طرق تربوية إيجابية معروفة — وليست بديلًا عن المختص."),
    ).toBeTruthy();
    expect(
      screen.getByTestId("intake-primary-button").props.accessibilityLabel,
    ).toBe("أرسل");

    await press("note-toggle");
    await fireEvent.changeText(
      screen.getByTestId("note-input"),
      "  يطلب ماء كثيرًا  ",
    );
    await until(() => text(`\u2066${"  يطلب ماء كثيرًا  ".length} / 140\u2069`));

    await press("intake-primary-button");
    await until(() =>
      expect(h.onSubmitted).toHaveBeenCalledWith({
        outcome: "resolved",
        conversationId: "conv-x",
      }),
    );
    expect(saveDraft).toHaveBeenCalledTimes(4);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit.mock.calls[0][0]).toEqual({
      childId: "child-adam",
      ageAtSituation: 4,
      triggerContext: "sleep",
      behaviorType: "leave_bed",
      parentReactions: ["yelled"],
      safetySignals: ["none"],
      optionalNote: "يطلب ماء كثيرًا",
    });
  });

  it("exclusive answers: «لم أفعل شيئًا بعد» clears the rest and is cleared by any other", async () => {
    await mount("default", {
      initialDraft: { triggerContext: "play", behaviorType: "hit" },
    });
    stepIs(3);
    await press("option-hit");
    await press("option-yelled");
    expect(checked("option-hit") && checked("option-yelled")).toBe(true);
    await press("option-nothing_yet");
    expect(checked("option-nothing_yet")).toBe(true);
    expect(checked("option-hit") || checked("option-yelled")).toBe(false);
    await press("option-ignored");
    expect(checked("option-nothing_yet")).toBe(false);
    expect(checked("option-ignored")).toBe(true);
  });

  it("changing the context drops a behavior that no longer belongs", async () => {
    await mount("default", {
      initialDraft: { triggerContext: "sleep", behaviorType: "cry_bedtime" },
    });
    stepIs(3);
    await press("intake-back-button");
    await inStep(2);
    await press("intake-back-button");
    await inStep(1);
    await press("option-food");
    await press("intake-primary-button");
    await inStep(2);
    expect(
      screen
        .getAllByTestId(/^option-/)
        .every((node) => node.props.accessibilityState.checked !== true),
    ).toBe(true);
    await press("intake-primary-button");
    await until(() =>
      expect(screen.getByTestId("validation-error")).toBeTruthy(),
    );
  });

  it("step_loading: skeleton replaces the card, dots move on, Next is disabled", async () => {
    await mount("step_loading");
    await press("option-play");
    await press("intake-primary-button");
    await until(() => expect(screen.getByTestId("step-skeleton")).toBeTruthy());
    stepIs(2);
    expect(
      screen.getByTestId("intake-primary-button").props.accessibilityState
        .disabled,
    ).toBe(true);
  });

  it("edge: a double tap on Next saves once", async () => {
    const saveDraft = jest.fn(
      () => new Promise<void>((resolve) => setTimeout(resolve, 150)),
    );
    await mount("default", { saveDraft });
    await press("option-play");
    await press("intake-primary-button");
    await fireEvent.press(screen.getByTestId("intake-primary-button"));
    await inStep(2);
    expect(saveDraft).toHaveBeenCalledTimes(1);
  });

  it("save_error: answers survive, retry moves on, back returns to the step", async () => {
    await mount("save_error");
    await press("option-play");
    await press("intake-primary-button");
    await until(() => expect(screen.getByTestId("intake-error")).toBeTruthy());
    text("تعذر حفظ هذه الخطوة");
    stepIs(2);
    await press("intake-back-button");
    await inStep(1);
    expect(checked("option-play")).toBe(true);
    await press("intake-primary-button");
    await inStep(2);
    expect(screen.queryByTestId("intake-error")).toBeNull();
  });

  it("submitting: calm interstitial, no header or back while preparing", async () => {
    await mount("preparing", { initialDraft: FULL_DRAFT });
    stepIs(5);
    await press("intake-primary-button");
    await until(() =>
      expect(screen.getByTestId("intake-preparing")).toBeTruthy(),
    );
    text("نجهّز الموقف");
    text("نختار لك الآن كلمات وخطوات هادئة تناسب عمر آدم.");
    expect(screen.queryByTestId("step-progress")).toBeNull();
    expect(screen.queryByTestId("intake-back-button")).toBeNull();
  });

  it("submit_error: stays on review with an error card, retry succeeds", async () => {
    const h = await mount("submit_error", { initialDraft: FULL_DRAFT });
    await press("intake-primary-button");
    await until(() => text("تعذر إرسال الموقف"));
    stepIs(5);
    expect(
      screen.getByTestId("intake-primary-button").props.accessibilityLabel,
    ).toBe("حاول مرة أخرى");
    await press("intake-primary-button");
    await until(() => expect(h.onSubmitted).toHaveBeenCalled());
  });

  it("prepare_error: full-screen failure; back to review keeps answers; retry succeeds", async () => {
    const h = await mount("prepare_error", { initialDraft: FULL_DRAFT });
    await press("intake-primary-button");
    await until(() =>
      expect(screen.getByTestId("intake-prepare-error")).toBeTruthy(),
    );
    text("تعذر تجهيز الموقف الآن");
    await press("back-to-review-button");
    await until(() => expect(screen.getByTestId("review-step")).toBeTruthy());
    text("المماطلة قبل النوم");
    await press("intake-primary-button");
    await until(() => expect(h.onSubmitted).toHaveBeenCalled());
  });

  it("redirected result is passed on untouched", async () => {
    const h = await mount("redirected", { initialDraft: FULL_DRAFT });
    await press("intake-primary-button");
    await until(() =>
      expect(h.onSubmitted).toHaveBeenCalledWith({
        outcome: "redirected",
        conversationId: "conv-new-2",
      }),
    );
  });

  it("resume_draft: opens at the first incomplete step with answers kept", async () => {
    await mount("resume_draft");
    stepIs(4);
    text("هل حدث شيء من هذا؟");
    await press("intake-back-button");
    await inStep(3);
    expect(checked("option-yelled")).toBe(true);
  });
});

describe("intake rules", () => {
  const child = { childId: "c", firstName: "آدم", ageBand: 4 } as const;

  it("exclusive toggles", () => {
    expect(toggleReaction(["hit", "yelled"], "nothing_yet")).toEqual([
      "nothing_yet",
    ]);
    expect(toggleReaction(["nothing_yet"], "hit")).toEqual(["hit"]);
    expect(toggleReaction(["nothing_yet"], "nothing_yet")).toEqual([]);
    expect(toggleSafetySignal(["someone_was_hurt"], "none")).toEqual(["none"]);
    expect(toggleSafetySignal(["none"], "worried_about_safety")).toEqual([
      "worried_about_safety",
    ]);
  });

  it("sanitizeDraft repairs a resumed draft", () => {
    const repaired = sanitizeDraft({
      ...createEmptyDraft(child),
      triggerContext: "food",
      behaviorType: "leave_bed",
      parentReactions: ["hit", "nothing_yet"],
      safetySignals: ["none", "someone_was_hurt"],
      optionalNote: "x".repeat(200),
    });
    expect(repaired.behaviorType).toBeNull();
    expect(repaired.parentReactions).toEqual(["nothing_yet"]);
    expect(repaired.safetySignals).toEqual(["none"]);
    expect(repaired.optionalNote).toHaveLength(140);
  });

  it("toSubmission: null until complete, empty note becomes null, no extra fields", () => {
    expect(toSubmission(createEmptyDraft(child))).toBeNull();
    const complete = {
      ...createEmptyDraft(child),
      ...FULL_DRAFT,
      optionalNote: "   ",
    } as IntakeDraft;
    expect(firstIncompleteStep(complete)).toBe(5);
    const submission = toSubmission(complete);
    expect(submission?.optionalNote).toBeNull();
    expect(Object.keys(submission ?? {}).sort()).toEqual([
      "ageAtSituation",
      "behaviorType",
      "childId",
      "optionalNote",
      "parentReactions",
      "safetySignals",
      "triggerContext",
    ]);
  });
});
