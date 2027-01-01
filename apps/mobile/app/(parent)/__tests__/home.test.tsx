import type { ChildSummary, HomeResponse } from "@hamsa/contracts";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { HamsahThemeProvider } from "@/design/theme";
import { HomeScreenView } from "@/features/home/components/organisms/HomeScreenView";
import type { HomeLoadState } from "@/features/home/types";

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
const longName: ChildSummary = {
  childId: "123e4567-e89b-42d3-a456-426614174002",
  firstName: "عبد الرحمن محمد",
  ageYears: 5,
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
  triggerContext: "transition",
  dueAt: "2026-12-20T10:00:00.000Z",
};
const recent = [
  {
    conversationId: "123e4567-e89b-42d3-a456-426614174201",
    triggerContext: "play" as const,
    behaviorType: "hit" as const,
    createdAt: "2026-12-10T10:00:00.000Z",
  },
  {
    conversationId: "123e4567-e89b-42d3-a456-426614174202",
    triggerContext: "food" as const,
    behaviorType: "refuse_food" as const,
    createdAt: "2026-12-09T10:00:00.000Z",
  },
  {
    conversationId: "123e4567-e89b-42d3-a456-426614174203",
    triggerContext: "sleep" as const,
    behaviorType: "leave_bed" as const,
    createdAt: "2026-12-08T10:00:00.000Z",
  },
];

const handlers = () => ({
  onSelectChild: jest.fn(),
  onSnoozeCheckIn: jest.fn(),
  onRetryChildren: jest.fn(),
  onRetryHome: jest.fn(),
  onAddChild: jest.fn(),
  onOpenSettings: jest.fn(),
});

function renderHome(state: HomeLoadState, h = handlers()) {
  render(
    <HamsahThemeProvider scheme="light">
      <HomeScreenView state={state} {...h} />
    </HamsahThemeProvider>,
  );
  return h;
}

function readyState(
  overrides: Partial<Extract<HomeLoadState, { type: "ready" }>> = {},
): Extract<HomeLoadState, { type: "ready" }> {
  return {
    type: "ready",
    children: [layla, adam],
    selectedChild: layla,
    home: {
      isFirstRun: false,
      selectedChildId: layla.childId,
      activeSituation,
      checkIn: null,
      recent: [],
    },
    visibleHome: {
      hasDraft: false,
      activeSituation,
      checkIn: null,
      recent: [],
      isEmpty: false,
    },
    ...overrides,
  };
}

describe("parent home", () => {
  it("loading: skeleton with chip rail and no child switcher", () => {
    renderHome({ type: "loading" });
    expect(screen.getByTestId("home-loading")).toBeTruthy();
    expect(screen.getByTestId("home-skeleton-chips")).toBeTruthy();
    expect(screen.queryByTestId("child-switcher")).toBeNull();
  });

  it("children error: alert, retry, and no chips", () => {
    const h = renderHome({ type: "children_error" });
    expect(screen.getByTestId("home-error")).toBeTruthy();
    expect(screen.queryByTestId("child-switcher")).toBeNull();
    fireEvent.press(screen.getByTestId("home-error-action"));
    expect(h.onRetryChildren).toHaveBeenCalledTimes(1);
  });

  it("first run: Arabic informative card with shared typography and no switcher", () => {
    const h = renderHome({ type: "first_run" });
    const greeting = screen.getByRole("header", { name: "أهلاً بك" });
    expect(greeting).toHaveStyle({
      fontFamily: "BalooBhaijaan2_700Bold",
      writingDirection: "rtl",
      textAlign: "right",
    });
    expect(screen.getByRole("header", { name: "أضف طفلك الأول" })).toBeTruthy();
    expect(
      screen.getByText(
        "أداة تربوية إيجابية لأطفال عمر 3 إلى 5 سنوات — تساعدك في مواقف العناد والرفض اليومية.",
      ),
    ).toBeTruthy();
    expect(screen.queryByTestId("child-switcher")).toBeNull();
    expect(screen.queryByTestId("bottom-action-bar")).toBeNull();
    fireEvent.press(screen.getByRole("button", { name: "أضف طفلاً" }));
    expect(h.onAddChild).toHaveBeenCalledTimes(1);
  });

  it("home error keeps children and selection visible and retries Home", () => {
    const h = renderHome({
      type: "home_error",
      children: [layla, adam],
      selectedChild: adam,
    });
    expect(
      screen.getByTestId(`child-chip-${adam.childId}`).props.accessibilityState,
    ).toMatchObject({ selected: true });
    fireEvent.press(screen.getByTestId("home-error-action"));
    expect(h.onRetryHome).toHaveBeenCalledTimes(1);
    expect(h.onRetryChildren).not.toHaveBeenCalled();
  });

  it("loading home keeps the switcher and shows a skeleton", () => {
    renderHome({
      type: "loading_home",
      children: [layla, adam],
      selectedChild: adam,
    });
    expect(screen.getByTestId("child-switcher")).toBeTruthy();
    expect(screen.getByTestId("home-loading")).toBeTruthy();
    expect(screen.queryByTestId("home-skeleton-chips")).toBeNull();
    expect(screen.queryByTestId("active-situation-card")).toBeNull();
  });

  it("ready: active card, bounded recent list, and child switching", () => {
    const h = renderHome(
      readyState({
        visibleHome: {
          hasDraft: false,
          activeSituation,
          checkIn: null,
          recent,
          isEmpty: false,
        },
      }),
    );
    expect(screen.getByText("النوم — المماطلة قبل النوم")).toBeTruthy();
    expect(screen.getByText("جاهزة")).toBeTruthy();
    expect(screen.getByText("أحدث موقف لليلى")).toBeTruthy();
    expect(screen.getAllByText("مواقف سابقة")).toHaveLength(1);
    expect(screen.getByText("10 ديسمبر")).toBeTruthy();
    expect(screen.queryByTestId("checkin-card")).toBeNull();
    expect(screen.getByTestId("bottom-action-bar")).toBeTruthy();
    expect(screen.getByTestId("new-situation-button")).toBeTruthy();
    expect(
      screen.queryByText("مساحة هادئة لدعمك في خطوات التربية اليومية."),
    ).toBeNull();

    fireEvent.press(screen.getByTestId(`child-chip-${adam.childId}`));
    expect(h.onSelectChild).toHaveBeenCalledWith(adam.childId);
    expect(
      screen.getByTestId(`child-chip-${layla.childId}`).props
        .accessibilityState,
    ).toMatchObject({ selected: true });
  });

  it("check-in shows without an active card and snooze reports the conversation", () => {
    const h = renderHome(
      readyState({
        visibleHome: {
          hasDraft: false,
          activeSituation: null,
          checkIn,
          recent: [],
          isEmpty: false,
        },
      }),
    );
    expect(screen.queryByTestId("active-situation-card")).toBeNull();
    expect(screen.getByTestId("checkin-card")).toBeTruthy();
    expect(
      screen.getByText("كيف سارت الأمور مع ليلى بعد موقف الانتقال والتوقف؟"),
    ).toBeTruthy();
    fireEvent.press(screen.getByTestId("snooze-checkin-button"));
    expect(h.onSnoozeCheckIn).toHaveBeenCalledWith(checkIn.conversationId);
  });

  it("calm empty state when nothing is active, due, or recent", () => {
    renderHome(
      readyState({
        visibleHome: {
          hasDraft: false,
          activeSituation: null,
          checkIn: null,
          recent: [],
          isEmpty: true,
        },
      }),
    );
    expect(screen.getByTestId("home-empty")).toBeTruthy();
    expect(screen.getByText("لا توجد مواقف بعد")).toBeTruthy();
    expect(
      screen.getByText(
        "عندما تواجه موقفًا صعبًا مع ليلى، ابدأ هنا لنرتب معًا خطوة هادئة.",
      ),
    ).toBeTruthy();
  });

  it("five children with a long name remain selectable and hide the add chip", () => {
    const five = [
      longName,
      layla,
      adam,
      { ...layla, childId: "123e4567-e89b-42d3-a456-426614174003" },
      { ...adam, childId: "123e4567-e89b-42d3-a456-426614174004" },
    ];
    renderHome(
      readyState({
        children: five,
        selectedChild: longName,
        visibleHome: {
          hasDraft: false,
          activeSituation: null,
          checkIn: null,
          recent: [],
          isEmpty: true,
        },
      }),
    );
    const chip = screen.getByTestId(`child-chip-${longName.childId}`);
    expect(chip.props.accessibilityLabel).toBe("عبد الرحمن محمد، 5 سنوات");
    expect(chip.props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.queryByTestId("add-child-chip")).toBeNull();
  });

  it("uses a neutral Arabic label when a child has no stored name", () => {
    renderHome(
      readyState({
        children: [{ childId: longName.childId, firstName: null, ageYears: 3 }],
        selectedChild: {
          childId: longName.childId,
          firstName: null,
          ageYears: 3,
        },
        visibleHome: {
          hasDraft: false,
          activeSituation: null,
          checkIn: null,
          recent: [],
          isEmpty: true,
        },
      }),
    );
    // The chip renders the name, the separator, and the age as separate runs
    // so the reading order is right-to-left; the accessible label carries the
    // whole phrase.
    expect(
      screen.getByTestId(`child-chip-${longName.childId}`).props
        .accessibilityLabel,
    ).toBe("طفلك، 3 سنوات");
    // The chip reads name, separator, then age as separate runs; the visible
    // text content carries all three.
    expect(screen.getByText(/طفلك/)).toBeTruthy();
    expect(
      screen.getByText(
        "عندما تواجه موقفًا صعبًا مع طفلك، ابدأ هنا لنرتب معًا خطوة هادئة.",
      ),
    ).toBeTruthy();
  });
});
