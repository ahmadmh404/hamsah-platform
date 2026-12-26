const mockGetToken = jest.fn().mockResolvedValue("token");

jest.mock("@clerk/expo", () => ({
  useAuth: () => ({ getToken: mockGetToken }),
}));

jest.mock("../../../api", () => ({
  ...jest.requireActual("../../../api"),
  startGateChallenge: jest.fn(),
  verifyGateChallenge: jest.fn(),
}));

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HamsahThemeProvider } from "@/design/theme";
import { startGateChallenge, verifyGateChallenge } from "../../../api";
import { ParentGateDialog } from "../ParentGateDialog";

const mockStart = jest.mocked(startGateChallenge);
const mockVerify = jest.mocked(verifyGateChallenge);

jest.setTimeout(15000);

const challenge = {
  challengeId: "123e4567-e89b-42d3-a456-426614174000",
  prompt: "اضغط على الرقم ثلاثة",
  choices: ["a", "b", "c", "d", "e", "f"],
  attemptsRemaining: 3,
  cooldownSecondsRemaining: 0,
};

function mount(onPassed = jest.fn(), onCancel = jest.fn()) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <HamsahThemeProvider scheme="light">
        <ParentGateDialog visible onPassed={onPassed} onCancel={onCancel} />
      </HamsahThemeProvider>
    </QueryClientProvider>,
  );
  return { onPassed, onCancel };
}

beforeEach(() => {
  mockStart.mockReset();
  mockVerify.mockReset();
});

describe("ParentGateDialog", () => {
  it("shows the prompt and six choices, then passes the issued token", async () => {
    mockStart.mockResolvedValue(challenge);
    mockVerify.mockResolvedValue({
      status: "passed",
      gateToken: "gate-token",
      expiresAt: "2026-12-25T10:05:00.000Z",
    });
    const { onPassed } = mount();
    expect(await screen.findByTestId("gate-prompt")).toBeTruthy();
    expect(screen.getByText(challenge.prompt)).toBeTruthy();
    fireEvent.press(screen.getByTestId("gate-choice-2"));
    await waitFor(() => expect(onPassed).toHaveBeenCalledWith("gate-token"));
  });

  it("shows a wrong-answer message and a fresh challenge", async () => {
    mockStart.mockResolvedValue(challenge);
    mockVerify.mockResolvedValue({
      status: "wrong",
      challenge: {
        ...challenge,
        challengeId: "123e4567-e89b-42d3-a456-426614174002",
      },
      attemptsRemaining: 2,
    });
    const { onPassed } = mount();
    expect(await screen.findByTestId("gate-prompt")).toBeTruthy();
    fireEvent.press(screen.getByTestId("gate-choice-0"));
    expect(await screen.findByTestId("gate-wrong")).toBeTruthy();
    expect(onPassed).not.toHaveBeenCalled();
  });

  it("disables choices and shows the cooldown message", async () => {
    mockStart.mockResolvedValue({
      ...challenge,
      cooldownSecondsRemaining: 60,
      choices: [],
    });
    mount();
    expect(await screen.findByTestId("gate-cooldown")).toBeTruthy();
    expect(screen.getByText("حاول بعد 60 ثانية")).toBeTruthy();
  });

  it("shows a retryable load error and cancels", async () => {
    mockStart.mockRejectedValueOnce(new Error("down"));
    const { onCancel } = mount();
    expect(await screen.findByTestId("gate-load-error")).toBeTruthy();
    mockStart.mockResolvedValue(challenge);
    fireEvent.press(screen.getByTestId("gate-retry"));
    expect(await screen.findByTestId("gate-prompt")).toBeTruthy();
    fireEvent.press(screen.getByTestId("gate-cancel"));
    expect(onCancel).toHaveBeenCalled();
  });
});
