import { libraryChildren } from "./mockData";
import type {
  IntakeScenario,
  IntakeScenarioKey,
  IntakeSubmitResult,
} from "../types/intake";
import { IntakeSubmitError } from "../utils/intakeErrors";

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
const never = <T>(): Promise<T> => new Promise<T>(() => undefined);

const resolved: IntakeSubmitResult = {
  outcome: "resolved",
  conversationId: "conv-new-1",
};

/**
 * Mock services per scenario. Failures happen once, so «حاول مرة أخرى» can be shown to recover.
 * `step_loading` never finishes saving; `preparing` never finishes submitting.
 */
export const createMockIntake = (
  scenario: IntakeScenarioKey,
): IntakeScenario => {
  const child = libraryChildren.adam;
  const okSave = async (): Promise<void> => {
    await delay(350);
  };
  const okSubmit = async (): Promise<IntakeSubmitResult> => {
    await delay(900);
    return resolved;
  };

  switch (scenario) {
    case "step_loading":
      return { child, saveDraft: () => never<void>(), submit: okSubmit };
    case "save_error": {
      let failed = false;
      return {
        child,
        saveDraft: async () => {
          await delay(350);
          if (!failed) {
            failed = true;
            throw new Error("network");
          }
        },
        submit: okSubmit,
      };
    }
    case "preparing":
      return {
        child,
        saveDraft: okSave,
        submit: () => never<IntakeSubmitResult>(),
      };
    case "submit_error":
    case "prepare_error": {
      let failed = false;
      const kind =
        scenario === "submit_error" ? "send_failed" : "prepare_failed";
      return {
        child,
        saveDraft: okSave,
        submit: async () => {
          await delay(900);
          if (!failed) {
            failed = true;
            throw new IntakeSubmitError(kind);
          }
          return resolved;
        },
      };
    }
    case "redirected":
      return {
        child,
        saveDraft: okSave,
        submit: async () => {
          await delay(900);
          return { outcome: "redirected", conversationId: "conv-new-2" };
        },
      };
    case "no_template":
      return {
        child,
        saveDraft: okSave,
        submit: async () => {
          await delay(900);
          return { outcome: "no_template", conversationId: "conv-new-3" };
        },
      };
    case "resume_draft":
      return {
        child,
        saveDraft: okSave,
        submit: okSubmit,
        initialDraft: {
          triggerContext: "sleep",
          behaviorType: "stall_bedtime",
          parentReactions: ["yelled"],
        },
      };
    default:
      return { child, saveDraft: okSave, submit: okSubmit };
  }
};
