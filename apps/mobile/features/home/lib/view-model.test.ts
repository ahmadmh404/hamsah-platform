import type { ChildSummary, HomeResponse } from "@hamsa/contracts";
import { buildHomeState, resolveSelectedChild } from "./view-model";

const layla: ChildSummary = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4,
};
const adam: ChildSummary = {
  childId: "123e4567-e89b-42d3-a456-426614174001",
  firstName: "آدم",
  ageYears: 3,
};

const firstRun: HomeResponse = {
  isFirstRun: true,
  selectedChildId: null,
  activeSituation: null,
  checkIn: null,
  recent: [],
};

const activeSituation: NonNullable<HomeResponse["activeSituation"]> = {
  conversationId: "123e4567-e89b-42d3-a456-426614174100",
  childFirstName: "ليلى",
  triggerContext: "sleep",
  behaviorType: "stall_bedtime",
  state: "story_ready",
  storyStatus: null,
  createdAt: "2026-12-20T10:00:00.000Z",
};

const checkIn: NonNullable<HomeResponse["checkIn"]> = {
  conversationId: "123e4567-e89b-42d3-a456-426614174101",
  childFirstName: "ليلى",
  triggerContext: "food",
  dueAt: "2026-12-20T10:00:00.000Z",
};

const recentRow = (index: number) => ({
  conversationId: `123e4567-e89b-42d3-a456-42661417420${index}`,
  triggerContext: "play" as const,
  behaviorType: "hit" as const,
  createdAt: `2026-12-1${index}T10:00:00.000Z`,
});

const returningHome: HomeResponse = {
  isFirstRun: false,
  selectedChildId: layla.childId,
  activeSituation,
  checkIn: null,
  recent: [recentRow(3), recentRow(2), recentRow(1), recentRow(0)],
};

const base = {
  childrenFailed: false,
  homeFailed: false,
  snoozedCheckInIds: new Set<string>(),
};

describe("buildHomeState", () => {
  it("distinguishes loading, child-list failure, and first-run states", () => {
    expect(
      buildHomeState({ ...base, children: undefined, selectedChildId: null })
        .type,
    ).toBe("loading");
    expect(
      buildHomeState({
        ...base,
        childrenFailed: true,
        children: undefined,
        selectedChildId: null,
      }).type,
    ).toBe("children_error");
    expect(
      buildHomeState({ ...base, children: [], selectedChildId: null }).type,
    ).toBe("first_run");
  });

  it("keeps the child list and selection on Home failure", () => {
    expect(
      buildHomeState({
        ...base,
        children: [layla, adam],
        selectedChildId: adam.childId,
        home: undefined,
        homeFailed: true,
      }),
    ).toEqual({
      type: "home_error",
      children: [layla, adam],
      selectedChild: adam,
    });
  });

  it("shows the switcher while the selected child's Home is loading, without stale cards", () => {
    expect(
      buildHomeState({
        ...base,
        children: [layla, adam],
        selectedChildId: adam.childId,
        home: returningHome,
      }),
    ).toEqual({
      type: "loading_home",
      children: [layla, adam],
      selectedChild: adam,
    });
  });

  it("falls back to the first child when the selected ID is unknown", () => {
    expect(resolveSelectedChild([layla, adam], "missing")).toBe(layla);
    const state = buildHomeState({
      ...base,
      children: [layla, adam],
      selectedChildId: "missing",
      home: returningHome,
    });
    expect(state.type).toBe("ready");
    if (state.type === "ready") expect(state.selectedChild).toBe(layla);
  });

  it("caps recent rows at three and keeps active content visible", () => {
    const state = buildHomeState({
      ...base,
      children: [layla],
      selectedChildId: null,
      home: returningHome,
    });
    if (state.type !== "ready") throw new Error("expected ready state");
    expect(state.visibleHome.recent).toHaveLength(3);
    expect(state.visibleHome.activeSituation).toEqual(activeSituation);
    expect(state.visibleHome.isEmpty).toBe(false);
  });

  it("shows a due check-in without an active card and hides it after snooze", () => {
    const home: HomeResponse = {
      ...firstRun,
      isFirstRun: false,
      selectedChildId: layla.childId,
      checkIn,
    };
    const visible = buildHomeState({
      ...base,
      children: [layla],
      selectedChildId: null,
      home,
    });
    if (visible.type !== "ready") throw new Error("expected ready state");
    expect(visible.visibleHome.activeSituation).toBeNull();
    expect(visible.visibleHome.checkIn).toEqual(checkIn);
    expect(visible.visibleHome.isEmpty).toBe(false);

    const snoozed = buildHomeState({
      ...base,
      children: [layla],
      selectedChildId: null,
      home,
      snoozedCheckInIds: new Set([checkIn.conversationId]),
    });
    if (snoozed.type !== "ready") throw new Error("expected ready state");
    expect(snoozed.visibleHome.checkIn).toBeNull();
    expect(snoozed.visibleHome.isEmpty).toBe(true);
  });

  it("keeps the Home non-empty and flags hasDraft when a draft exists", () => {
    const state = buildHomeState({
      ...base,
      children: [layla],
      selectedChildId: null,
      home: { ...firstRun, isFirstRun: false, selectedChildId: layla.childId },
      hasDraft: true,
    });
    if (state.type !== "ready") throw new Error("expected ready state");
    expect(state.visibleHome.hasDraft).toBe(true);
    expect(state.visibleHome.isEmpty).toBe(false);
  });

  it("resolves the selected child to the stored id, not the first child", () => {
    const state = buildHomeState({
      ...base,
      children: [layla, adam],
      selectedChildId: adam.childId,
      home: { ...returningHome, selectedChildId: adam.childId },
    });
    if (state.type !== "ready") throw new Error("expected ready state");
    expect(state.selectedChild.childId).toBe(adam.childId);
  });

  it("never blocks Home once the children list has loaded", () => {
    const state = buildHomeState({
      ...base,
      children: [layla],
      selectedChildId: null,
      home: returningHome,
    });
    expect(state.type).toBe("ready");
  });
});
