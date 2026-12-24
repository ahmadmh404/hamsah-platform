import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "../src/theme/ThemeProvider";
import { HomeScreen } from "../src/screens/HomeScreen";
import { createMockLoader } from "../src/data/mockLoaders";
import { buildHomeViewModel } from "../src/utils/homeViewModel";
import { formatDayMonth } from "../src/utils/formatters";
import { mockSnapshots } from "../src/data/mockData";
import type { HomeScenarioKey } from "../src/types/home";

jest.mock("@expo/vector-icons", () => ({ MaterialIcons: "MaterialIcons" }));

const handlers = () => ({
  onOpenSituation: jest.fn(),
  onStartIntake: jest.fn(),
  onOpenCheckIn: jest.fn(),
  onOpenLibrary: jest.fn(),
  onOpenSettings: jest.fn(),
  onOpenHelp: jest.fn(),
  onAddChild: jest.fn(),
});

const mount = async (scenario: HomeScenarioKey, h = handlers()) => {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider preference="light">
        <HomeScreen loader={createMockLoader(scenario)} {...h} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  return h;
};

describe("HomeScreen states", () => {
  it("loading: skeleton, no chips, disabled CTA", async () => {
    await mount("loading");
    expect(await screen.findByTestId("home-skeleton")).toBeTruthy();
    expect(screen.queryByTestId("add-child-chip")).toBeNull();
    expect(
      screen.getByTestId("new-situation-button").props.accessibilityState
        .disabled,
    ).toBe(true);
  });

  it("default: active card, earlier list capped at 3, no check-in", async () => {
    const h = await mount("default");
    expect(await screen.findByText("النوم — المماطلة قبل النوم")).toBeTruthy();
    expect(screen.getByText("جاهزة")).toBeTruthy();
    expect(screen.queryByTestId("checkin-card")).toBeNull();
    expect(screen.getByText("10 ديسمبر")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("open-situation-button"));
    expect(h.onOpenSituation).toHaveBeenCalledWith("conv-layla-3");
  });

  it("checkin_due: reminder shows and snooze hides it", async () => {
    await mount("checkin_due");
    expect(await screen.findByTestId("checkin-card")).toBeTruthy();
    expect(
      screen.getByText("كيف سارت الأمور مع ليلى بعد موقف وقت النوم؟"),
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId("snooze-checkin-button"));
    await waitFor(() =>
      expect(screen.queryByTestId("checkin-card")).toBeNull(),
    );
  });

  it("no_active_situation: calm empty card routes to intake", async () => {
    const h = await mount("no_active_situation");
    expect(await screen.findByText("لا توجد مواقف بعد")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("home-empty-action"));
    expect(h.onStartIntake).toHaveBeenCalledWith(
      expect.objectContaining({ childId: "child-layla" }),
    );
  });

  it("first_run: only the add-first-child card, no chips, no bottom CTA", async () => {
    const h = await mount("first_run");
    expect(await screen.findByTestId("home-first-run")).toBeTruthy();
    expect(screen.queryByTestId("new-situation-button")).toBeNull();
    expect(screen.queryByTestId("add-child-chip")).toBeNull();
    await fireEvent.press(screen.getByTestId("home-first-run-action"));
    expect(h.onAddChild).toHaveBeenCalled();
  });

  it("error: chips stay, retry recovers to default content", async () => {
    await mount("error");
    expect(await screen.findByTestId("home-error")).toBeTruthy();
    expect(screen.getByTestId("child-chip-child-adam")).toBeTruthy();
    expect(
      screen.getByTestId("new-situation-button").props.accessibilityState
        .disabled,
    ).toBe(false);
    await fireEvent.press(screen.getByTestId("home-error-action"));
    expect(await screen.findByText("النوم — المماطلة قبل النوم")).toBeTruthy();
  });

  it("error_total: error card, no chips, CTA disabled", async () => {
    await mount("error_total");
    expect(await screen.findByTestId("home-error")).toBeTruthy();
    expect(screen.queryByTestId("child-chip-child-adam")).toBeNull();
    expect(
      screen.getByTestId("new-situation-button").props.accessibilityState
        .disabled,
    ).toBe(true);
  });

  it("switching child swaps the active situation", async () => {
    await mount("default");
    await screen.findByText("النوم — المماطلة قبل النوم");
    await fireEvent.press(screen.getByTestId("child-chip-child-adam"));
    expect(await screen.findByText("اللعب — رمي الألعاب")).toBeTruthy();
    expect(screen.getByText("أحدث موقف لآدم")).toBeTruthy();
  });

  it("edge: five children hides add chip; check-in without active card still renders", async () => {
    await mount("long_names_max_children");
    expect(await screen.findByTestId("checkin-card")).toBeTruthy();
    expect(screen.queryByTestId("active-situation-card")).toBeNull();
    expect(screen.queryByTestId("add-child-chip")).toBeNull();
    expect(screen.getByText("عبد الرحمن محمد · 5")).toBeTruthy();
  });
});

describe("pure helpers", () => {
  it("view model: unknown selected child falls back to the first child", () => {
    const m = buildHomeViewModel(
      "ready",
      mockSnapshots.default,
      "missing",
      new Set(),
    );
    expect(m.selectedChild?.firstName).toBe("ليلى");
  });
  it('formatDayMonth: bad dates give empty string, not "NaN"', () => {
    expect(formatDayMonth("not-a-date")).toBe("");
    expect(formatDayMonth("2026-12-01T10:00:00")).toBe("1 ديسمبر");
  });
});
