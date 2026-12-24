import { HamsahThemeProvider } from "@/design/theme";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { Button, Card, OptionCard, Text, TextField } from "../index";

import { Screen } from "../Screen";

function renderWithTheme(element: React.ReactElement) {
  return render(
    <HamsahThemeProvider scheme="light">{element}</HamsahThemeProvider>,
  );
}

describe("Hamsah UI primitives", () => {
  it("renders semantic Arabic typography with scalable text", () => {
    renderWithTheme(
      <Text variant="heading" accessibilityRole="header">
        عنوان تجريبي
      </Text>,
    );
    expect(screen.getByRole("header")).toHaveTextContent("عنوان تجريبي");
  });

  it("exposes button role, disabled state, and accessible loading label", () => {
    renderWithTheme(
      <Button
        label="حفظ"
        loading
        loadingLabel="جارٍ الحفظ"
        onPress={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "جارٍ الحفظ" })).toBeDisabled();
  });

  it("shows keyboard focus on buttons and option cards", () => {
    renderWithTheme(
      <>
        <Button label="متابعة" onPress={() => undefined} />
        <OptionCard label="اختيار" selected={false} onPress={() => undefined} />
      </>,
    );
    const button = screen.getByRole("button", { name: "متابعة" });
    const option = screen.getByRole("radio", { name: "اختيار" });

    fireEvent(button, "focus");
    fireEvent(option, "focus");

    expect(button).toHaveStyle({ borderWidth: 2, borderColor: "#3F6E5C" });
    expect(option).toHaveStyle({ borderWidth: 2, borderColor: "#3F6E5C" });
  });

  it("reports option state and activates its full card", () => {
    const onPress = jest.fn();
    renderWithTheme(
      <OptionCard label="خيار أول" selected={false} onPress={onPress} />,
    );
    const option = screen.getByRole("radio", {
      name: "خيار أول",
      checked: false,
    });
    fireEvent.press(option);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("associates field label and announces invalid helper text", () => {
    renderWithTheme(
      <TextField label="الاسم" labelId="child-name" errorText="الاسم مطلوب" />,
    );
    expect(screen.getByLabelText("الاسم")).toBeTruthy();
    expect(screen.getByRole("alert")).toHaveTextContent("الاسم مطلوب");
  });

  it("renders token-backed card and safe-area screen", () => {
    renderWithTheme(
      <Screen testID="foundation-screen">
        <Card testID="foundation-card">
          <Text>محتوى</Text>
        </Card>
      </Screen>,
    );
    expect(screen.getByTestId("foundation-screen")).toBeTruthy();
    expect(screen.getByTestId("foundation-card")).toBeTruthy();
  });
});
