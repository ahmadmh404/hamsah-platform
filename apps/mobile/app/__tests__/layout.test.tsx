jest.mock("@/global.css", () => ({}));

jest.mock("expo-font", () => ({
  useFonts: () => [true, null],
}));

jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: () => Promise.resolve(),
  hideAsync: () => Promise.resolve(),
}));

jest.mock("react-native-safe-area-context", () => {
  const React = jest.requireActual("react") as typeof import("react");
  return {
    SafeAreaProvider: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    SafeAreaView: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

const mockScreens: Array<{ name?: string }> = [];

jest.mock("expo-router", () => {
  const React = jest.requireActual("react") as typeof import("react");
  const StackScreen = ({ name }: { name?: string }) => {
    mockScreens.push({ name });
    return null;
  };
  const Stack = ({ children }: { children?: React.ReactNode }) => {
    // Mirror expo-router's Stack, which runs React.Children.toArray over its
    // children and interpolates unknown child types into a warning string.
    // A fragment child has a Symbol type and throws "Cannot convert Symbol to string".
    React.Children.toArray(children).forEach((child) => {
      if (React.isValidElement(child) && child.type !== StackScreen) {
        // Template literal interpolation mirrors expo-router's warning path,
        // which throws when child.type is a Symbol (React.Fragment).
        const label = `${child.type}`;
        throw new Error(`Unknown child element passed to Stack: ${label}`);
      }
    });
    return React.createElement(React.Fragment, null, children);
  };
  return { Stack: Object.assign(Stack, { Screen: StackScreen }) };
});

import { fireEvent, render, screen } from "@testing-library/react-native";
import RootLayout, { ErrorBoundary, SuspenseFallback } from "../_layout";

describe("RootLayout", () => {
  it("renders the dev preview screens as flat Stack children", () => {
    const world = globalThis as typeof globalThis & { __DEV__?: boolean };
    const previousDev = world.__DEV__;
    world.__DEV__ = true;
    mockScreens.length = 0;

    try {
      render(<RootLayout />);

      const names = mockScreens.map((screen) => screen.name);
      expect(names).toContain("(preview)/home");
      expect(names).toContain("(preview)/design-system");
      expect(screen.getByTestId("app-rtl-root")).toBeTruthy();
    } finally {
      world.__DEV__ = previousDev;
    }
  });

  it("shows the app loading screen as the route Suspense fallback", () => {
    render(<SuspenseFallback />);
    expect(screen.getByTestId("app-loading-screen")).toBeTruthy();
  });

  it("shows the global error screen and retries from the route ErrorBoundary", () => {
    const retry = jest.fn().mockResolvedValue(undefined);
    render(<ErrorBoundary error={new Error("boom")} retry={retry} />);
    expect(screen.getByTestId("app-error-screen")).toBeTruthy();
    expect(screen.getByText("حدث أمر غير متوقع")).toBeTruthy();
    fireEvent.press(screen.getByTestId("app-error-retry"));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("mounts a single ClerkProvider so the provider is not duplicated", () => {
    const clerkMock = jest.requireMock("@clerk/expo") as {
      ClerkProvider: (props: { children: React.ReactNode }) => React.ReactNode;
    };
    const spy = jest.spyOn(clerkMock, "ClerkProvider");
    try {
      render(<RootLayout />);
      expect(spy.mock.calls.length).toBe(1);
    } finally {
      spy.mockRestore();
    }
  });
});
