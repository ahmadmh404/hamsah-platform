import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "../src/theme/ThemeProvider";
import { ChildLibraryScreen } from "../src/screens/ChildLibraryScreen";
import { createMockLibrary } from "../src/data/mockLibraryLoaders";
import { buildLibraryRows } from "../src/data/mockData";
import {
  formatDayMonthYear,
  getSituationBadgeLabel,
} from "../src/utils/formatters";
import {
  buildLibraryViewModel,
  mergeRows,
} from "../src/utils/libraryViewModel";
import type { LibraryLoader, LibraryScenarioKey } from "../src/types/library";

// State updates from the mock loaders arrive outside act on purpose; silence the act warning for this file.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = false;

jest.mock("@expo/vector-icons", () => ({ MaterialIcons: "MaterialIcons" }));

const handlers = () => ({
  onBack: jest.fn(),
  onEditChild: jest.fn(),
  onOpenSituation: jest.fn(),
  onStartIntake: jest.fn(),
});

const mount = async (
  scenario: LibraryScenarioKey,
  h = handlers(),
  loaderOverride?: LibraryLoader,
) => {
  const mock = createMockLibrary(scenario);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider preference="light">
        <ChildLibraryScreen
          child={mock.child}
          loader={loaderOverride ?? mock.loader}
          {...h}
        />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  return h;
};

/**
 * Polls an assertion with plain timers between tries. The mock loaders resolve on real timers, outside any
 * act scope; RNTL's waitFor/findBy stopped flushing those updates after an earlier test had used fireEvent.
 */
const until = async (
  assertion: () => void,
  timeoutMs = 3000,
): Promise<void> => {
  const started = Date.now();
  for (;;) {
    try {
      assertion();
      return;
    } catch (error) {
      if (Date.now() - started > timeoutMs) throw error;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  }
};

const rowCount = () => screen.queryAllByTestId(/^situation-row-/).length;

describe("ChildLibraryScreen states", () => {
  it("loading: header and CTA are usable, skeleton replaces rows", async () => {
    const h = await mount("loading");
    await until(() =>
      expect(screen.getByTestId("library-skeleton")).toBeTruthy(),
    );
    expect(screen.getByText("مواقف آدم · 4 سنوات")).toBeTruthy();
    expect(rowCount()).toBe(0);
    await fireEvent.press(screen.getByTestId("new-situation-button"));
    expect(h.onStartIntake).toHaveBeenCalledWith(
      expect.objectContaining({ childId: "child-adam" }),
    );
    await fireEvent.press(screen.getByTestId("back-button"));
    expect(h.onBack).toHaveBeenCalled();
  });

  it("default: first page of 10, badges per state, load more appends the rest and disappears", async () => {
    const h = await mount("default");
    await until(() => expect(rowCount()).toBe(10));
    expect(screen.getByText("الطعام — رفض الطعام")).toBeTruthy();
    expect(screen.getByText("12 ديسمبر 2026")).toBeTruthy();
    expect(screen.getByText("بانتظار المتابعة")).toBeTruthy();
    expect(screen.getAllByText("مغلقة").length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByTestId("situation-row-lib-1"));
    expect(h.onOpenSituation).toHaveBeenCalledWith("lib-1");
    await fireEvent.press(screen.getByTestId("load-more-button"));
    await until(() => expect(rowCount()).toBe(14));
    expect(screen.queryByTestId("load-more")).toBeNull();
  });

  it("empty: calm card routes to intake", async () => {
    const h = await mount("empty");
    await until(() =>
      expect(screen.getByText("لا توجد مواقف بعد")).toBeTruthy(),
    );
    expect(
      screen.getByText(
        "عندما تسجّل موقفًا لآدم، ستجده محفوظًا هنا للرجوع إليه في أي وقت.",
      ),
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId("library-empty-action"));
    expect(h.onStartIntake).toHaveBeenCalledWith(
      expect.objectContaining({ childId: "child-adam" }),
    );
  });

  it("error: retry recovers to the list", async () => {
    await mount("error");
    await until(() =>
      expect(screen.getByText("تعذر تحميل مواقف آدم")).toBeTruthy(),
    );
    expect(rowCount()).toBe(0);
    await fireEvent.press(screen.getByTestId("library-error-action"));
    await until(() => expect(rowCount()).toBe(10));
  });

  it("loading_more: rows stay, button is busy and disabled", async () => {
    await mount("loading_more");
    await until(() => expect(rowCount()).toBe(10));
    await fireEvent.press(screen.getByTestId("load-more-button"));
    await until(() => expect(screen.getByText("جاري التحميل…")).toBeTruthy());
    expect(
      screen.getByTestId("load-more-button").props.accessibilityState.disabled,
    ).toBe(true);
    expect(rowCount()).toBe(10);
  });

  it("load_more_error: keeps rows, shows retry, second try appends", async () => {
    await mount("load_more_error");
    await until(() => expect(rowCount()).toBe(10));
    await fireEvent.press(screen.getByTestId("load-more-button"));
    await until(() =>
      expect(screen.getByText("تعذر تحميل المزيد حاليًا.")).toBeTruthy(),
    );
    expect(rowCount()).toBe(10);
    await fireEvent.press(screen.getByTestId("load-more-button"));
    await until(() => expect(rowCount()).toBe(20));
    expect(screen.queryByText("تعذر تحميل المزيد حاليًا.")).toBeNull();
  });

  it("edge: long name and exactly one page means no load more", async () => {
    await mount("long_name_exact_page");
    await until(() => expect(rowCount()).toBe(10));
    expect(screen.getByText("مواقف عبد الرحمن محمد · 5 سنوات")).toBeTruthy();
    expect(screen.queryByTestId("load-more")).toBeNull();
  });

  it("edge: a double tap on load more sends one request", async () => {
    const all = buildLibraryRows(25);
    const calls: Array<string | null> = [];
    const loader: LibraryLoader = async (cursor) => {
      calls.push(cursor);
      if (cursor !== null)
        await new Promise((resolve) => setTimeout(resolve, 150));
      const start = cursor === null ? 0 : Number(cursor);
      return {
        rows: all.slice(start, start + 10),
        nextCursor: start + 10 < all.length ? String(start + 10) : null,
      };
    };
    await mount("default", handlers(), loader);
    await until(() => expect(rowCount()).toBe(10));
    const button = screen.getByTestId("load-more-button");
    await fireEvent.press(button);
    await fireEvent.press(button);
    await until(() => expect(rowCount()).toBe(20));
    expect(calls).toEqual([null, "10"]);
  });
});

describe("library helpers", () => {
  it("badge priority: closed, then check-in due, then state", () => {
    expect(getSituationBadgeLabel("closed", true)).toBe("مغلقة");
    expect(getSituationBadgeLabel("story_ready", true)).toBe(
      "بانتظار المتابعة",
    );
    expect(getSituationBadgeLabel("story_ready", false)).toBe("جاهزة");
    expect(getSituationBadgeLabel("intake_in_progress", false)).toBe(
      "غير مكتمل",
    );
  });
  it("mergeRows drops duplicates and keeps order", () => {
    const rows = buildLibraryRows(5);
    const merged = mergeRows(rows.slice(0, 3), rows.slice(2));
    expect(merged.map((r) => r.conversationId)).toEqual(
      rows.map((r) => r.conversationId),
    );
  });
  it("view model: failed first load never shows partial rows; zero rows is empty", () => {
    const rows = buildLibraryRows(2);
    expect(
      buildLibraryViewModel("failed", rows, null, "idle").rows,
    ).toHaveLength(0);
    expect(buildLibraryViewModel("ready", [], null, "idle").viewState).toBe(
      "empty",
    );
    expect(buildLibraryViewModel("ready", rows, "2", "loading").viewState).toBe(
      "loading_more",
    );
  });
  it("formatDayMonthYear: bad date gives empty string", () => {
    expect(formatDayMonthYear("nope")).toBe("");
    expect(formatDayMonthYear("2026-12-12T10:00:00")).toBe("12 ديسمبر 2026");
  });
});
