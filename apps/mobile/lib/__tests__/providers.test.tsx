jest.mock("@clerk/expo", () => ({
  ClerkProvider: ({ children }: { children: React.ReactNode }) => children,
}));

import { render } from "@testing-library/react-native";
import { Text } from "react-native";
import { Providers } from "../providers";

describe("Providers", () => {
  it("renders children without web only devtools in native dev", () => {
    const world = globalThis as typeof globalThis & { __DEV__?: boolean };
    const previousDev = world.__DEV__;
    world.__DEV__ = true;

    try {
      const view = render(
        <Providers>
          <Text>محتوى تجريبي</Text>
        </Providers>,
      );
      expect(view.getByText("محتوى تجريبي")).toBeTruthy();
      expect(JSON.stringify(view.toJSON())).not.toContain(
        "tsqd-parent-container",
      );
    } finally {
      world.__DEV__ = previousDev;
    }
  });
});
