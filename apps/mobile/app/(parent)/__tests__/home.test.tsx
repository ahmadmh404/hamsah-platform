const mockGetToken = jest.fn().mockResolvedValue("token");
const mockAuth = { isSignedIn: true, isLoaded: true, getToken: mockGetToken };

jest.mock("@clerk/expo", () => ({
  useAuth: () => mockAuth,
}));

const mockRouter = { replace: jest.fn() };
jest.mock("expo-router", () => ({
  useRouter: () => mockRouter,
}));

import { render, screen, waitFor } from "@testing-library/react-native";
import { HamsahThemeProvider } from "@/design/theme";
import HomeScreen from "../home";

const firstRun = { isFirstRun: true };

const originalFetch = globalThis.fetch;
const originalBase = process.env.EXPO_PUBLIC_API_BASE_URL;

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.example.test";
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  process.env.EXPO_PUBLIC_API_BASE_URL = originalBase;
});

function mount() {
  return render(
    <HamsahThemeProvider scheme="light">
      <HomeScreen />
    </HamsahThemeProvider>,
  );
}

describe("parent home", () => {
  it("renders the Arabic first-run state with shared typography", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => firstRun,
    }) as jest.Mock;

    mount();

    expect(screen.getByTestId("parent-home")).toBeTruthy();
    expect(await screen.findByTestId("home-first-run")).toBeTruthy();
    const greeting = screen.getByRole("header", { name: "أهلاً بك" });
    expect(greeting).toHaveStyle({
      fontFamily: "BalooBhaijaan2_700Bold",
      writingDirection: "rtl",
      textAlign: "right",
    });
    expect(
      screen.getByText("مساحة هادئة لدعمك في خطوات التربية اليومية."),
    ).toBeTruthy();
  });

  it("shows the returning placeholder when the parent has children", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        isFirstRun: false,
      }),
    }) as jest.Mock;

    mount();
    expect(await screen.findByTestId("home-placeholder")).toBeTruthy();
    expect(screen.getByText("لا توجد تحديثات جديدة الآن.")).toBeTruthy();
  });

  it("shows a retryable error", async () => {
    globalThis.fetch = jest
      .fn()
      .mockRejectedValueOnce(new Error("network down")) as jest.Mock;

    mount();
    expect(await screen.findByTestId("home-error")).toBeTruthy();
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledTimes(1));
    expect(screen.getByText("تحقق من اتصالك ثم حاول مرة أخرى.")).toBeTruthy();
  });
});
