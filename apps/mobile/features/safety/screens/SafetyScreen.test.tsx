import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { HamsahThemeProvider } from "@/design/theme";
import { ApiError } from "@/lib/api/request";
import type { SafetyLoader, SafetyRead, SafetyResource } from "../types";
import { SafetyScreen } from "./SafetyScreen";

jest.setTimeout(15000);

const resource: SafetyResource = {
  id: "123e4567-e89b-42d3-a456-426614174002",
  label: "خط المساعدة",
  contactType: "phone",
  value: "12345",
  regionCode: "SY",
};

const read = (over: Partial<SafetyRead> = {}): SafetyRead => ({
  conversationId: "123e4567-e89b-42d3-a456-4266141740aa",
  childId: "123e4567-e89b-42d3-a456-426614174000",
  state: "redirected",
  safetyOutcome: "redirected",
  reasonCategory: "safety_concern",
  messageTemplateId: "safety_concern_v1",
  resources: [resource],
  canEditAnswers: true,
  childFirstName: "ليلى",
  ...over,
});

function mount(loader: SafetyLoader) {
  const handlers = {
    onEditAnswers: jest.fn(),
    onGoHome: jest.fn(),
    onOpenResource: jest.fn(),
  };
  render(
    <HamsahThemeProvider scheme="light">
      <SafetyScreen conversationId="c1" loader={loader} {...handlers} />
    </HamsahThemeProvider>,
  );
  return handlers;
}

describe("SafetyScreen", () => {
  it("renders the support layout with the template and resources for a safety concern (AC-11, AC-17)", async () => {
    const handlers = mount(async () => read());
    await waitFor(() =>
      expect(screen.getByTestId("support-card")).toBeTruthy(),
    );
    expect(screen.getByText("نحتاج أن نتوقف هنا")).toBeTruthy();
    expect(screen.getByTestId("resource-list")).toBeTruthy();
    fireEvent.press(screen.getByTestId(`resource-${resource.id}`));
    expect(handlers.onOpenResource).toHaveBeenCalledWith(resource);
  });

  it("shows the neutral specialist line when no verified resource exists (AC-10, AC-17)", async () => {
    mount(async () => read({ resources: [] }));
    await waitFor(() =>
      expect(screen.getByTestId("support-neutral-line")).toBeTruthy(),
    );
    expect(screen.queryByTestId("resource-list")).toBeNull();
  });

  it("shows the fallback layout with no resources and edit for age_out_of_scope (AC-17)", async () => {
    const handlers = mount(async () =>
      read({
        reasonCategory: "age_out_of_scope",
        messageTemplateId: "age_out_of_scope_v1",
      }),
    );
    await waitFor(() =>
      expect(screen.getByTestId("support-fallback")).toBeTruthy(),
    );
    expect(screen.getByText("هذا العمر خارج نطاق همسة حاليًا")).toBeTruthy();
    expect(screen.queryByTestId("resource-list")).toBeNull();
    fireEvent.press(screen.getByTestId("edit-answers"));
    expect(handlers.onEditAnswers).toHaveBeenCalledWith(
      "123e4567-e89b-42d3-a456-426614174000",
    );
  });

  it("hides edit answers for template_unavailable (AC-12, AC-17)", async () => {
    mount(async () =>
      read({
        reasonCategory: "template_unavailable",
        messageTemplateId: "template_unavailable_v1",
        resources: [],
        canEditAnswers: false,
      }),
    );
    await waitFor(() =>
      expect(screen.getByTestId("support-fallback")).toBeTruthy(),
    );
    expect(screen.queryByTestId("edit-answers")).toBeNull();
  });

  it("shows the calm passed view for a passed conversation, never the no-guidance fallback (AC-18)", async () => {
    const handlers = mount(async () =>
      read({
        state: "safety_screening",
        safetyOutcome: "passed",
        reasonCategory: null,
        messageTemplateId: null,
        resources: [],
        canEditAnswers: false,
      }),
    );
    await waitFor(() =>
      expect(screen.getByTestId("support-passed")).toBeTruthy(),
    );
    expect(screen.getByText("هذا الموقف في نطاق همسة")).toBeTruthy();
    expect(screen.queryByTestId("support-fallback")).toBeNull();
    fireEvent.press(screen.getByTestId("go-home"));
    expect(handlers.onGoHome).toHaveBeenCalled();
  });

  it("shows a calm retryable error and recovers on retry (AC-17)", async () => {
    const loader: SafetyLoader = jest
      .fn()
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce(read());
    mount(loader);
    await waitFor(() =>
      expect(screen.getByTestId("support-error")).toBeTruthy(),
    );
    fireEvent.press(screen.getByTestId("support-retry"));
    await waitFor(() =>
      expect(screen.getByTestId("support-card")).toBeTruthy(),
    );
  });

  it("shows the conversation not found state with a home action (AC-17)", async () => {
    const handlers = mount(async () => {
      throw new ApiError("not_found", "لا يوجد", 404);
    });
    await waitFor(() =>
      expect(screen.getByTestId("safety-not-found")).toBeTruthy(),
    );
    fireEvent.press(screen.getByTestId("safety-not-found-home"));
    expect(handlers.onGoHome).toHaveBeenCalled();
  });

  it("never shows the child name, a matched term, guidance or story on the screen (AC-8, AC-17)", async () => {
    mount(async () => read());
    await waitFor(() =>
      expect(screen.getByTestId("support-card")).toBeTruthy(),
    );
    expect(screen.queryByText("ليلى")).toBeNull();
    expect(screen.queryByText(/كدمات/)).toBeNull();
  });
});
