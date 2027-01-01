import {
  buildSafetyViewModel,
  isUsableResource,
  usableResources,
} from "./view-model";
import type { SafetyRead, SupportResource } from "../types";

const resource = (over: Partial<SupportResource> = {}): SupportResource => ({
  id: "123e4567-e89b-42d3-a456-426614174002",
  label: "خط المساعدة",
  contactType: "phone",
  value: "12345",
  regionCode: "SY",
  ...over,
});

const read = (over: Partial<SafetyRead> = {}): SafetyRead => ({
  conversationId: "123e4567-e89b-42d3-a456-4266141740aa",
  childId: "123e4567-e89b-42d3-a456-426614174000",
  state: "redirected",
  safetyOutcome: "redirected",
  reasonCategory: "safety_concern",
  messageTemplateId: "safety_concern_v1",
  resources: [resource()],
  canEditAnswers: true,
  childFirstName: "ليلى",
  ...over,
});

describe("safety view model", () => {
  it("maps loading, error and not found phases to the matching view state (AC-17)", () => {
    expect(buildSafetyViewModel({ kind: "loading" }).viewState).toBe("loading");
    expect(buildSafetyViewModel({ kind: "load_error" }).viewState).toBe(
      "error",
    );
    expect(buildSafetyViewModel({ kind: "not_found" }).viewState).toBe(
      "not_found",
    );
  });

  it("shows the support layout with resources for a safety concern (AC-17)", () => {
    const model = buildSafetyViewModel({ kind: "ready", read: read() });
    expect(model.viewState).toBe("support");
    expect(model.template?.title).toBe("نحتاج أن نتوقف هنا");
    expect(model.resources).toHaveLength(1);
    expect(model.canEditAnswers).toBe(true);
    expect(model.childId).toBe("123e4567-e89b-42d3-a456-426614174000");
  });

  it("shows the support layout for professional_support_suggested (AC-17)", () => {
    const model = buildSafetyViewModel({
      kind: "ready",
      read: read({
        reasonCategory: "professional_support_suggested",
        messageTemplateId: "professional_support_v1",
      }),
    });
    expect(model.viewState).toBe("support");
    expect(model.template?.title).toBe("قد يفيدك دعم متخصص");
  });

  it("shows the fallback layout with no resources for age_out_of_scope (AC-17)", () => {
    const model = buildSafetyViewModel({
      kind: "ready",
      read: read({
        reasonCategory: "age_out_of_scope",
        messageTemplateId: "age_out_of_scope_v1",
      }),
    });
    expect(model.viewState).toBe("fallback");
    expect(model.template?.title).toBe("هذا العمر خارج نطاق همسة حاليًا");
    expect(model.resources).toEqual([]);
  });

  it("shows the fallback layout with no resources and not editable for template_unavailable (AC-17)", () => {
    const model = buildSafetyViewModel({
      kind: "ready",
      read: read({
        reasonCategory: "template_unavailable",
        messageTemplateId: "template_unavailable_v1",
        canEditAnswers: false,
      }),
    });
    expect(model.viewState).toBe("fallback");
    expect(model.resources).toEqual([]);
    expect(model.canEditAnswers).toBe(false);
  });

  it("falls back to the category template when the template id is unknown (AC-11)", () => {
    const model = buildSafetyViewModel({
      kind: "ready",
      read: read({ messageTemplateId: "unknown_v9" }),
    });
    expect(model.template?.title).toBe("نحتاج أن نتوقف هنا");
  });

  it("drops unusable resources and keeps dialable or openable ones (AC-17)", () => {
    const usable = [
      resource(),
      resource({ id: "b", contactType: "web", value: "https://example.org/a" }),
      resource({ id: "c", contactType: "phone", value: "no digits here" }),
      resource({ id: "d", contactType: "web", value: "   " }),
    ];
    expect(usableResources(usable).map((r) => r.id)).toEqual([
      "123e4567-e89b-42d3-a456-426614174002",
      "b",
    ]);
    expect(isUsableResource(resource({ value: "x" }))).toBe(false);
  });

  it("returns no template and the passed view for a passed conversation (AC-18)", () => {
    const model = buildSafetyViewModel({
      kind: "ready",
      read: read({
        state: "safety_screening",
        safetyOutcome: "passed",
        reasonCategory: null,
        messageTemplateId: null,
        resources: [],
        canEditAnswers: false,
      }),
    });
    expect(model.viewState).toBe("passed");
    expect(model.template).toBeNull();
    expect(model.resources).toEqual([]);
    expect(model.childId).toBe("123e4567-e89b-42d3-a456-426614174000");
  });
});
