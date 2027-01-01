const mockGetToken = jest.fn().mockResolvedValue("token");
const mockRequestGate = jest.fn();

jest.mock("@clerk/expo", () => ({
  useAuth: () => ({ getToken: mockGetToken }),
}));

jest.mock("@/features/parent-gate", () => ({
  useParentGate: () => mockRequestGate,
}));

jest.mock("../api", () => ({
  ...jest.requireActual("../api"),
  fetchChild: jest.fn(),
  createChild: jest.fn(),
  updateChild: jest.fn(),
  deleteChild: jest.fn(),
}));

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HamsahThemeProvider } from "@/design/theme";
import { createChild, deleteChild, fetchChild, updateChild } from "../api";
import { ChildEditorScreen } from "./ChildEditorScreen";

const mockFetchChild = jest.mocked(fetchChild);
const mockCreateChild = jest.mocked(createChild);
const mockUpdateChild = jest.mocked(updateChild);
const mockDeleteChild = jest.mocked(deleteChild);

const childId = "123e4567-e89b-42d3-a456-426614174000";
const child = {
  childId,
  firstName: "ليلى",
  ageYears: 4 as const,
  gender: "girl" as const,
};

jest.setTimeout(15000);

function mount(childIdProp: string | null, onClose = jest.fn()) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <HamsahThemeProvider scheme="light">
        <ChildEditorScreen childId={childIdProp} onClose={onClose} />
      </HamsahThemeProvider>
    </QueryClientProvider>,
  );
  return { queryClient, onClose };
}

beforeEach(() => {
  mockRequestGate.mockReset();
  mockFetchChild.mockReset();
  mockCreateChild.mockReset();
  mockUpdateChild.mockReset();
  mockDeleteChild.mockReset();
});

describe("ChildEditorScreen", () => {
  it("add: validates required fields and creates a child", async () => {
    mockCreateChild.mockResolvedValue(child);
    mount(null);
    fireEvent.press(screen.getByTestId("child-save"));
    expect(screen.getByTestId("age-error")).toBeTruthy();
    expect(screen.getByTestId("gender-error")).toBeTruthy();

    fireEvent.changeText(screen.getByTestId("child-name"), "  ليلى  ");
    fireEvent.press(screen.getByTestId("age-4"));
    fireEvent.press(screen.getByTestId("gender-girl"));
    fireEvent.press(screen.getByTestId("child-save"));

    await waitFor(() =>
      expect(mockCreateChild).toHaveBeenCalledWith(expect.any(Function), {
        firstName: "ليلى",
        ageYears: 4,
        gender: "girl",
      }),
    );
  });

  it("add: shows the limit message on a 409 conflict", async () => {
    const { ApiError } = jest.requireActual("@/lib/api/request");
    mockCreateChild.mockRejectedValue(new ApiError("conflict", "limit", 409));
    mount(null);
    fireEvent.changeText(screen.getByTestId("child-name"), "ليلى");
    fireEvent.press(screen.getByTestId("age-4"));
    fireEvent.press(screen.getByTestId("gender-girl"));
    fireEvent.press(screen.getByTestId("child-save"));
    expect(await screen.findByTestId("child-save-error")).toBeTruthy();
    expect(screen.getByText("يمكنك إضافة 5 أطفال كحد أقصى.")).toBeTruthy();
  });

  it("edit: shows the child editor skeleton mirroring the form while loading", async () => {
    let resolveFetch: (value: typeof child) => void = () => undefined;
    mockFetchChild.mockReturnValue(
      new Promise<typeof child>((resolve) => {
        resolveFetch = resolve;
      }),
    );
    mount(childId);
    const skeleton = screen.getByTestId("child-editor-skeleton");
    expect(skeleton).toBeTruthy();
    expect(skeleton.props.accessibilityState).toEqual({ busy: true });
    expect(screen.getByTestId("child-editor-skeleton-age")).toBeTruthy();
    expect(screen.getByTestId("child-editor-skeleton-gender")).toBeTruthy();
    expect(screen.queryByTestId("child-name")).toBeNull();
    resolveFetch(child);
    expect(await screen.findByTestId("child-name")).toBeTruthy();
    expect(screen.queryByTestId("child-editor-skeleton")).toBeNull();
  });

  it("edit: loads and prefills the child, saves only changed fields", async () => {
    mockFetchChild.mockResolvedValue(child);
    mockUpdateChild.mockResolvedValue({ ...child, ageYears: 5 });
    const { onClose } = mount(childId);
    expect(await screen.findByTestId("child-name")).toBeTruthy();
    expect(screen.getByTestId("child-name").props.value).toBe("ليلى");

    fireEvent.press(screen.getByTestId("age-5"));
    fireEvent.press(screen.getByTestId("child-save"));
    await waitFor(() =>
      expect(mockUpdateChild).toHaveBeenCalledWith(
        expect.any(Function),
        childId,
        {
          ageYears: 5,
        },
      ),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalledWith("saved"));
  });

  it("edit: closing an unchanged form closes without a request", async () => {
    mockFetchChild.mockResolvedValue(child);
    const { onClose } = mount(childId);
    expect(await screen.findByTestId("child-name")).toBeTruthy();
    fireEvent.press(screen.getByTestId("child-save"));
    await waitFor(() => expect(onClose).toHaveBeenCalledWith("dismissed"));
    expect(mockUpdateChild).not.toHaveBeenCalled();
  });

  it("edit: load failure shows a retry and not_found shows the missing message", async () => {
    const { ApiError } = jest.requireActual("@/lib/api/request");
    mockFetchChild.mockRejectedValueOnce(new ApiError("internal", "x", 500));
    mockFetchChild.mockResolvedValueOnce(child);
    mount(childId);
    expect(await screen.findByTestId("child-editor-load-error")).toBeTruthy();
    fireEvent.press(screen.getByTestId("child-editor-retry"));
    expect(await screen.findByTestId("child-name")).toBeTruthy();

    mockFetchChild.mockReset();
    mockFetchChild.mockRejectedValue(new ApiError("not_found", "x", 404));
    const view = render(
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <HamsahThemeProvider scheme="light">
          <ChildEditorScreen childId={childId} onClose={jest.fn()} />
        </HamsahThemeProvider>
      </QueryClientProvider>,
    );
    expect(await screen.findByTestId("child-editor-missing")).toBeTruthy();
    view.unmount();
  });

  it("edit: delete confirms, passes the gate, and deletes with the issued token", async () => {
    mockFetchChild.mockResolvedValue(child);
    mockRequestGate.mockResolvedValue("gate-token");
    mockDeleteChild.mockResolvedValue({ ok: true });
    const { onClose } = mount(childId);
    expect(await screen.findByTestId("child-delete")).toBeTruthy();

    fireEvent.press(screen.getByTestId("child-delete"));
    expect(screen.getByTestId("delete-dialog")).toBeTruthy();
    fireEvent.press(screen.getByTestId("delete-dialog-confirm"));

    await waitFor(() =>
      expect(mockDeleteChild).toHaveBeenCalledWith(
        expect.any(Function),
        childId,
        "gate-token",
      ),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalledWith("deleted"));
  });

  it("edit: a cancelled gate keeps the editor open and deletes nothing", async () => {
    mockFetchChild.mockResolvedValue(child);
    mockRequestGate.mockResolvedValue(null);
    mount(childId);
    expect(await screen.findByTestId("child-delete")).toBeTruthy();
    fireEvent.press(screen.getByTestId("child-delete"));
    fireEvent.press(screen.getByTestId("delete-dialog-confirm"));
    await waitFor(() => expect(mockRequestGate).toHaveBeenCalled());
    expect(mockDeleteChild).not.toHaveBeenCalled();
  });

  it("edit: a failed delete keeps the editor open and shows a delete error", async () => {
    mockFetchChild.mockResolvedValue(child);
    mockRequestGate.mockResolvedValue("gate-token");
    mockDeleteChild.mockRejectedValue(new Error("boom"));
    const { onClose } = mount(childId);
    expect(await screen.findByTestId("child-delete")).toBeTruthy();
    fireEvent.press(screen.getByTestId("child-delete"));
    fireEvent.press(screen.getByTestId("delete-dialog-confirm"));
    expect(await screen.findByTestId("child-delete-error")).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("unsaved changes ask to discard before closing", async () => {
    mockFetchChild.mockResolvedValue(child);
    const { onClose } = mount(childId);
    expect(await screen.findByTestId("child-name")).toBeTruthy();
    fireEvent.changeText(screen.getByTestId("child-name"), "آدم");
    fireEvent.press(screen.getByTestId("sheet-close"));
    expect(screen.getByTestId("discard-dialog")).toBeTruthy();
    fireEvent.press(screen.getByTestId("discard-dialog-confirm"));
    await waitFor(() => expect(onClose).toHaveBeenCalledWith("dismissed"));
  });
});
