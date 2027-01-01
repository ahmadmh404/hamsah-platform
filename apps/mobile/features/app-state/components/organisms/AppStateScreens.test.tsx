import { fireEvent, render, screen } from "@testing-library/react-native";
import { HamsahThemeProvider } from "@/design/theme";
import { AppErrorScreen } from "./AppErrorScreen";
import { AppLoadingScreen } from "./AppLoadingScreen";

jest.mock("react-native-safe-area-context", () => {
  const React = jest.requireActual("react") as typeof import("react");
  return {
    SafeAreaView: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  };
});

describe("AppLoadingScreen", () => {
  it("renders the brand, tagline, calm status and safety footer", () => {
    render(
      <HamsahThemeProvider scheme="light">
        <AppLoadingScreen />
      </HamsahThemeProvider>,
    );
    expect(screen.getByTestId("app-loading-screen")).toBeTruthy();
    expect(screen.getByTestId("brand-mark-logo")).toBeTruthy();
    expect(screen.getByText("همسة")).toBeTruthy();
    expect(screen.getByText("مرافقة تربوية هادئة للوالدين")).toBeTruthy();
    expect(screen.getByText("جاري تجهيز مساحتك...")).toBeTruthy();
    expect(screen.getByText("مساحة آمنة لك ولطفلك")).toBeTruthy();
    expect(
      screen.getByTestId("app-loading-status").props.accessibilityState,
    ).toMatchObject({ busy: true });
  });
});

describe("AppErrorScreen", () => {
  it("shows the unexpected error copy and both actions", () => {
    const onRetry = jest.fn();
    const onBackToSignIn = jest.fn();
    render(
      <HamsahThemeProvider scheme="light">
        <AppErrorScreen onRetry={onRetry} onBackToSignIn={onBackToSignIn} />
      </HamsahThemeProvider>,
    );
    expect(screen.getByText("حدث أمر غير متوقع")).toBeTruthy();
    expect(
      screen.getByText(
        "لم نتمكن من فتح التطبيق الآن. بياناتك محفوظة بأمان، ويمكنك المحاولة مرة أخرى بهدوء.",
      ),
    ).toBeTruthy();
    expect(screen.getByTestId("app-error-card").props.accessibilityRole).toBe(
      "alert",
    );
    fireEvent.press(screen.getByTestId("app-error-retry"));
    expect(onRetry).toHaveBeenCalledTimes(1);
    fireEvent.press(screen.getByTestId("app-error-sign-in"));
    expect(onBackToSignIn).toHaveBeenCalledTimes(1);
  });
});
