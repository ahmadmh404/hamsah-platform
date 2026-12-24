import { useCallback, useMemo, useState } from "react";
import type { ChildSummary, HomeResponse } from "@hamsa/contracts";
import { buildHomeState } from "../lib/view-model";

export interface UseHomeScreenInput {
  readonly children: readonly ChildSummary[] | undefined;
  readonly childrenFailed: boolean;
  readonly home: HomeResponse | undefined;
  readonly homeFailed: boolean;
  readonly selectedChildId: string | null;
  readonly snoozedCheckInIds: ReadonlySet<string>;
}

export function useHomeScreen(input: UseHomeScreenInput) {
  return useMemo(
    () =>
      buildHomeState({
        children: input.children,
        childrenFailed: input.childrenFailed,
        home: input.home,
        homeFailed: input.homeFailed,
        selectedChildId: input.selectedChildId,
        snoozedCheckInIds: input.snoozedCheckInIds,
      }),
    [
      input.children,
      input.childrenFailed,
      input.home,
      input.homeFailed,
      input.selectedChildId,
      input.snoozedCheckInIds,
    ],
  );
}

/** In-memory Home interaction state: selection and local check-in snooze. */
export function useHomeSelection() {
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [snoozedCheckInIds, setSnoozedCheckInIds] = useState<
    ReadonlySet<string>
  >(() => new Set());

  const snoozeCheckIn = useCallback((conversationId: string) => {
    setSnoozedCheckInIds((previous) => new Set(previous).add(conversationId));
  }, []);

  const reset = useCallback(() => {
    setSelectedChildId(null);
    setSnoozedCheckInIds(new Set());
  }, []);

  return {
    selectedChildId,
    setSelectedChildId,
    snoozedCheckInIds,
    snoozeCheckIn,
    reset,
  };
}
