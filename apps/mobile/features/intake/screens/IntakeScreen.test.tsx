import type { ChildSummary, IntakeDraftPayload } from "@hamsa/contracts";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { HamsahThemeProvider } from "@/design/theme";
import type { IntakeGateway } from "../types";
import { IntakeScreen } from "./IntakeScreen";

jest.setTimeout(15000);

const child: ChildSummary = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "آدم",
  ageYears: 4,
};

function makeGateway(overrides: Partial<IntakeGateway> = {}): IntakeGateway {
  return {
    loadDraft: jest.fn().mockResolvedValue(null),
    saveDraft: jest.fn().mockResolvedValue(undefined),
    deleteDraft: jest.fn().mockResolvedValue(undefined),
    submit: jest.fn().mockResolvedValue({
      conversationId: "123e4567-e89b-42d3-a456-4266141740aa",
      state: "safety_screening",
      next: "safety_screen",
    }),
    ...overrides,
  };
}

function mount(
  gateway: IntakeGateway,
  handlers: {
    onExit?: () => void;
    onSubmitted?: (result: { readonly conversationId: string }) => void;
    onReturnHome?: () => void;
  } = {},
  childValue: ChildSummary | null = child,
) {
  const props = {
    child: childValue,
    gateway,
    onExit: handlers.onExit ?? jest.fn(),
    onSubmitted: handlers.onSubmitted ?? jest.fn(),
    onReturnHome: handlers.onReturnHome ?? jest.fn(),
  };
  render(
    <HamsahThemeProvider scheme="light">
      <IntakeScreen {...props} />
    </HamsahThemeProvider>,
  );
  return props;
}

const press = (testID: string) => fireEvent.press(screen.getByTestId(testID));
const checked = (testID: string) =>
  screen.getByTestId(testID).props.accessibilityState.checked === true;
const inStep = async (n: 1 | 2 | 3 | 4 | 5) => {
  await waitFor(() => {
    expect(
      screen.getByTestId(n === 5 ? "review-step" : `step-${n}`),
    ).toBeTruthy();
    expect(screen.getByTestId("step-progress").props.accessibilityLabel).toBe(
      `الخطوة ${n} من 5`,
    );
  });
};

const fullDraft: IntakeDraftPayload = {
  ageAtSituation: 4,
  triggerContext: "sleep",
  behaviorType: "stall_bedtime",
  parentReactions: ["yelled"],
  safetySignals: ["none"],
};

describe("IntakeScreen", () => {
  it("shows the child not found state when the child is missing", () => {
    const onReturnHome = jest.fn();
    mount(makeGateway(), { onReturnHome }, null);
    expect(screen.getByTestId("intake-child-not-found")).toBeTruthy();
    press("child-not-found-card-action");
    expect(onReturnHome).toHaveBeenCalled();
  });

  it("shows the intake step skeleton while the draft loads", async () => {
    const gateway = makeGateway({
      loadDraft: jest.fn(() => new Promise(() => undefined)),
    });
    mount(gateway);
    expect(await screen.findByTestId("intake-loading")).toBeTruthy();
    expect(screen.getByTestId("step-skeleton")).toBeTruthy();
    expect(screen.getByTestId("intake-header-skeleton")).toBeTruthy();
    expect(
      screen.getByTestId("step-skeleton").props.accessibilityState,
    ).toEqual({
      busy: true,
    });
  });

  it("shows a calm retry with a start fresh option on draft load failure", async () => {
    const gateway = makeGateway({
      loadDraft: jest
        .fn()
        .mockRejectedValueOnce(new Error("offline"))
        .mockResolvedValueOnce(null),
    });
    mount(gateway);
    expect(await screen.findByTestId("load-error-card")).toBeTruthy();
    press("load-error-card-action");
    await inStep(1);
    expect(screen.getByTestId("age-chip")).toBeTruthy();
  });

  it("starts fresh at step 1 with the child's age when there is no draft", async () => {
    mount(makeGateway());
    await inStep(1);
    expect(screen.getByText("العمر: 4 سنوات")).toBeTruthy();
  });

  it("resumes at the first incomplete step with the saved age overriding the child's", async () => {
    mount(
      makeGateway({
        loadDraft: jest.fn().mockResolvedValue({
          ageAtSituation: 5,
          triggerContext: "sleep",
          behaviorType: "stall_bedtime",
          parentReactions: ["yelled"],
        }),
      }),
    );
    await inStep(4);
    press("intake-back-button");
    await inStep(3);
    expect(checked("option-yelled")).toBe(true);
    press("intake-back-button");
    await inStep(2);
    expect(screen.getByText("النوم · 5 سنوات")).toBeTruthy();
  });

  it("step 1: Next without a choice shows a calm validation message and saves nothing", async () => {
    const gateway = makeGateway();
    mount(gateway);
    await inStep(1);
    press("intake-primary-button");
    expect(await screen.findByTestId("validation-error")).toBeTruthy();
    expect(gateway.saveDraft).not.toHaveBeenCalled();
  });

  it("age can be adjusted for this situation only", async () => {
    mount(makeGateway());
    await inStep(1);
    press("edit-age-button");
    press("age-option-5");
    expect(await screen.findByText("العمر: 5 سنوات")).toBeTruthy();
  });

  it("happy path: each Next saves, review summarizes, submit creates a conversation", async () => {
    const gateway = makeGateway();
    const onSubmitted = jest.fn();
    mount(gateway, { onSubmitted });
    await inStep(1);

    press("option-sleep");
    press("intake-primary-button");
    await inStep(2);
    expect(gateway.saveDraft).toHaveBeenCalledTimes(1);
    expect(screen.getByText("النوم · 4 سنوات")).toBeTruthy();
    press("option-leave_bed");
    press("intake-primary-button");
    await inStep(3);
    expect(gateway.saveDraft).toHaveBeenCalledTimes(2);
    press("option-yelled");
    press("intake-primary-button");
    await inStep(4);
    press("option-none");
    press("intake-primary-button");
    await inStep(5);

    expect(screen.getByText("ملخص الموقف")).toBeTruthy();
    expect(screen.getByText("الخروج من السرير")).toBeTruthy();
    expect(screen.getByText("رفعت صوتي")).toBeTruthy();
    press("note-toggle");
    fireEvent.changeText(
      screen.getByTestId("note-input"),
      "  يطلب ماء كثيرًا  ",
    );
    press("intake-primary-button");

    await waitFor(() =>
      expect(onSubmitted).toHaveBeenCalledWith({
        conversationId: "123e4567-e89b-42d3-a456-4266141740aa",
      }),
    );
    expect(gateway.saveDraft).toHaveBeenCalledTimes(4);
    expect(gateway.submit).toHaveBeenCalledWith({
      ageAtSituation: 4,
      triggerContext: "sleep",
      behaviorType: "leave_bed",
      parentReactions: ["yelled"],
      safetySignals: ["none"],
      optionalNote: "يطلب ماء كثيرًا",
    });
  });

  it("exclusive answers clear the rest and are cleared by any other", async () => {
    mount(
      makeGateway({
        loadDraft: jest.fn().mockResolvedValue({
          triggerContext: "play",
          behaviorType: "hit",
        }),
      }),
    );
    await inStep(3);
    press("option-hit");
    press("option-yelled");
    expect(checked("option-hit") && checked("option-yelled")).toBe(true);
    press("option-nothing_yet");
    expect(checked("option-nothing_yet")).toBe(true);
    expect(checked("option-hit") || checked("option-yelled")).toBe(false);
    press("option-ignored");
    expect(checked("option-nothing_yet")).toBe(false);
    expect(checked("option-ignored")).toBe(true);
  });

  it("changing the context drops a behavior that no longer belongs", async () => {
    const gateway = makeGateway();
    mount(gateway, undefined, child);
    await inStep(1);
    press("option-sleep");
    press("intake-primary-button");
    await inStep(2);
    press("option-cry_bedtime");
    press("intake-primary-button");
    await inStep(3);
    press("intake-back-button");
    await inStep(2);
    press("intake-back-button");
    await inStep(1);
    press("option-food");
    press("intake-primary-button");
    await inStep(2);
    expect(
      screen
        .getAllByTestId(/^option-/)
        .every((node) => node.props.accessibilityState.checked !== true),
    ).toBe(true);
    press("intake-primary-button");
    expect(await screen.findByTestId("validation-error")).toBeTruthy();
  });

  it("shows the calming skeleton while saving and ignores double taps", async () => {
    let resolveSave: () => void = () => undefined;
    const saveDraft = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSave = resolve;
        }),
    );
    mount(makeGateway({ saveDraft }));
    await inStep(1);
    press("option-play");
    press("intake-primary-button");
    expect(await screen.findByTestId("step-skeleton")).toBeTruthy();
    expect(
      screen.getByTestId("intake-primary-button").props.accessibilityState
        .disabled,
    ).toBe(true);
    fireEvent.press(screen.getByTestId("intake-primary-button"));
    resolveSave();
    await inStep(2);
    expect(saveDraft).toHaveBeenCalledTimes(1);
  });

  it("shows the review skeleton while saving the move from step 4 to review", async () => {
    let resolveSave: () => void = () => undefined;
    const saveDraft = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSave = resolve;
        }),
    );
    mount(
      makeGateway({
        saveDraft,
        loadDraft: jest.fn().mockResolvedValue({
          ageAtSituation: 4,
          triggerContext: "sleep",
          behaviorType: "stall_bedtime",
          parentReactions: ["yelled"],
        }),
      }),
    );
    await inStep(4);
    press("option-none");
    press("intake-primary-button");
    expect(await screen.findByTestId("review-skeleton")).toBeTruthy();
    expect(screen.getByTestId("review-skeleton-summary")).toBeTruthy();
    expect(
      screen.getByTestId("review-skeleton").props.accessibilityState,
    ).toEqual({ busy: true });
    resolveSave();
    await inStep(5);
    expect(screen.queryByTestId("review-skeleton")).toBeNull();
  });

  it("a failed save keeps the answers and leaves retry on the target step", async () => {
    const saveDraft = jest
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(undefined);
    mount(makeGateway({ saveDraft }));
    await inStep(1);
    press("option-play");
    press("intake-primary-button");
    expect(await screen.findByTestId("intake-error")).toBeTruthy();
    expect(screen.getByText("تعذر حفظ هذه الخطوة")).toBeTruthy();
    expect(screen.getByTestId("step-progress").props.accessibilityLabel).toBe(
      "الخطوة 2 من 5",
    );
    press("intake-primary-button");
    await inStep(2);
    expect(screen.queryByTestId("intake-error")).toBeNull();
  });

  it("a failed submit keeps the answers and retries", async () => {
    const submit = jest
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({
        conversationId: "123e4567-e89b-42d3-a456-4266141740aa",
        state: "safety_screening",
        next: "safety_screen",
      });
    const onSubmitted = jest.fn();
    mount(
      makeGateway({
        submit,
        loadDraft: jest.fn().mockResolvedValue(fullDraft),
      }),
      {
        onSubmitted,
      },
    );
    await inStep(5);
    press("intake-primary-button");
    expect(await screen.findByTestId("intake-error")).toBeTruthy();
    expect(screen.getByText("تعذر إرسال الموقف")).toBeTruthy();
    press("intake-primary-button");
    await waitFor(() => expect(onSubmitted).toHaveBeenCalled());
  });

  it("shows the submitting interstitial without the header", async () => {
    const submit = jest.fn(() => new Promise<never>(() => undefined));
    mount(
      makeGateway({
        submit,
        loadDraft: jest.fn().mockResolvedValue(fullDraft),
      }),
    );
    await inStep(5);
    press("intake-primary-button");
    expect(await screen.findByTestId("intake-preparing")).toBeTruthy();
    expect(screen.getByText("نجهّز الموقف")).toBeTruthy();
    expect(screen.queryByTestId("step-progress")).toBeNull();
    expect(screen.queryByTestId("intake-back-button")).toBeNull();
  });

  it("leaving with no unsaved changes exits directly", async () => {
    const onExit = jest.fn();
    mount(makeGateway(), { onExit });
    await inStep(1);
    press("intake-back-button");
    expect(onExit).toHaveBeenCalled();
    expect(screen.queryByTestId("leave-dialog")).toBeNull();
  });

  it("leaving from step 1 with no draft saves nothing and exits, but with answers opens the dialog", async () => {
    const onExit = jest.fn();
    mount(makeGateway(), { onExit });
    await inStep(1);
    press("option-play");
    press("intake-back-icon");
    expect(await screen.findByTestId("leave-dialog")).toBeTruthy();
    expect(onExit).not.toHaveBeenCalled();
    press("leave-keep-editing");
    await waitFor(() =>
      expect(screen.queryByTestId("leave-dialog")).toBeNull(),
    );
    expect(checked("option-play")).toBe(true);
  });

  it("dialog Save writes the draft and exits; a save failure shows a retry", async () => {
    const saveDraft = jest
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(undefined);
    const onExit = jest.fn();
    mount(makeGateway({ saveDraft }), { onExit });
    await inStep(1);
    press("option-play");
    press("intake-back-icon");
    press("leave-save");
    await waitFor(() =>
      expect(screen.getByTestId("leave-save-error")).toBeTruthy(),
    );
    expect(onExit).not.toHaveBeenCalled();
    press("leave-save");
    await waitFor(() => expect(onExit).toHaveBeenCalled());
  });

  it("dialog Discard deletes the server draft and exits even when the delete fails", async () => {
    const deleteDraft = jest.fn().mockRejectedValue(new Error("offline"));
    const onExit = jest.fn();
    mount(makeGateway({ deleteDraft }), { onExit });
    await inStep(1);
    press("option-play");
    press("intake-back-icon");
    press("leave-discard");
    await waitFor(() => expect(onExit).toHaveBeenCalled());
    expect(deleteDraft).toHaveBeenCalled();
  });

  it("has RTL text and accessible roles on options, progress, alerts and dialog", async () => {
    mount(makeGateway());
    await inStep(1);
    const title = screen.getByText("موقف جديد");
    expect(title.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ writingDirection: "rtl" }),
      ]),
    );
    expect(screen.getByTestId("step-progress").props.accessibilityRole).toBe(
      "progressbar",
    );
    expect(screen.getByTestId("option-play").props.accessibilityRole).toBe(
      "radio",
    );
    press("intake-primary-button");
    expect(
      (await screen.findByTestId("validation-error")).props.accessibilityRole,
    ).toBe("alert");
    press("option-play");
    press("intake-back-icon");
    const dialog = await screen.findByTestId("leave-dialog");
    expect(dialog.props.accessibilityViewIsModal).toBe(true);
  });
});
