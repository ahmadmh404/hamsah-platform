import type { SafetyReasonCategory } from "@hamsa/contracts";
import { supportTemplateByCategory, supportTemplates } from "../data/copy";
import type {
  SafetyRead,
  SafetyViewState,
  SupportResource,
  SupportTemplate,
} from "../types";

export interface SafetyLoadPhase {
  readonly kind: "loading" | "load_error" | "not_found" | "ready";
  readonly read?: SafetyRead;
}

export interface SafetyViewModel {
  readonly viewState: SafetyViewState;
  readonly template: SupportTemplate | null;
  readonly resources: readonly SupportResource[];
  readonly canEditAnswers: boolean;
  readonly childId: string | null;
}

const SUPPORT_CATEGORIES: readonly SafetyReasonCategory[] = [
  "safety_concern",
  "professional_support_suggested",
];

/**
 * A resource is usable when a phone number has digits or a web value looks
 * like a URL, so the row's action can actually open or dial it.
 */
export function isUsableResource(resource: SupportResource): boolean {
  const value = resource.value.trim();
  if (value.length === 0) return false;
  if (resource.contactType === "phone") return /[0-9]{2,}/.test(value);
  return /^https?:\/\//i.test(value) || /^[\w-]+(\.[\w-]+)+/.test(value);
}

export function usableResources(
  resources: readonly SupportResource[],
): SupportResource[] {
  return resources.filter(isUsableResource);
}

/**
 * Pure mapping from the loaded safety read to a layout:
 * - support categories get the resources layout; age and template_unavailable
 *   get the centered fallback layout
 * - an unknown template id falls back to the category's own template
 * - unusable resources are dropped; the fallback layout never shows resources
 * - a passed conversation has no template and no support layout
 */
export function buildSafetyViewModel(phase: SafetyLoadPhase): SafetyViewModel {
  if (phase.kind === "loading")
    return {
      viewState: "loading",
      template: null,
      resources: [],
      canEditAnswers: false,
      childId: null,
    };
  if (phase.kind === "not_found")
    return {
      viewState: "not_found",
      template: null,
      resources: [],
      canEditAnswers: false,
      childId: null,
    };
  if (phase.kind === "load_error" || !phase.read)
    return {
      viewState: "error",
      template: null,
      resources: [],
      canEditAnswers: false,
      childId: null,
    };

  const read = phase.read;
  const category = read.reasonCategory;
  if (read.safetyOutcome === "passed" || category === null) {
    // A passed conversation has no support layout yet (guidance owns it).
    return {
      viewState: "passed",
      template: null,
      resources: [],
      canEditAnswers: false,
      childId: read.childId,
    };
  }

  const isSupport = SUPPORT_CATEGORIES.includes(category);
  const template =
    (read.messageTemplateId
      ? supportTemplates[read.messageTemplateId]
      : undefined) ??
    supportTemplates[supportTemplateByCategory[category]] ??
    null;

  if (!isSupport) {
    // No guidance is available for this situation: the centered fallback
    // layout, never resources, and only age_out_of_scope is editable.
    return {
      viewState: "fallback",
      template,
      resources: [],
      canEditAnswers: read.canEditAnswers,
      childId: read.childId,
    };
  }

  return {
    viewState: "support",
    template,
    resources: usableResources(read.resources),
    canEditAnswers: read.canEditAnswers,
    childId: read.childId,
  };
}
