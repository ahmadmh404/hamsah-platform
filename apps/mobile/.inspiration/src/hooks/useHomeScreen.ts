import { useCallback, useEffect, useMemo, useState } from "react";
import type { HomeLoader, HomeSnapshot } from "../types/home";
import {
  buildHomeViewModel,
  type HomeLoadPhase,
  type HomeViewModel,
} from "../utils/homeViewModel";

export interface UseHomeScreenResult {
  readonly model: HomeViewModel;
  readonly selectChild: (childId: string) => void;
  readonly snoozeCheckIn: (conversationId: string) => void;
  readonly retry: () => void;
}

/** Loads Home data, tracks the selected child and locally snoozed check-ins. Rendering stays in components. */
export const useHomeScreen = (loader: HomeLoader): UseHomeScreenResult => {
  const [phase, setPhase] = useState<HomeLoadPhase>("loading");
  const [snapshot, setSnapshot] = useState<HomeSnapshot | null>(null);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [snoozed, setSnoozed] = useState<ReadonlySet<string>>(
    () => new Set<string>(),
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setPhase("loading");
    loader().then(
      (result) => {
        if (cancelled) return;
        setSnapshot(result);
        setSelectedChildId((current) =>
          current && result.children.some((c) => c.childId === current)
            ? current
            : result.selectedChildId,
        );
        setPhase("ready");
      },
      () => {
        if (cancelled) return;
        setSnapshot(null);
        setPhase("failed");
      },
    );
    return () => {
      cancelled = true;
    };
  }, [loader, attempt]);

  const model = useMemo(
    () => buildHomeViewModel(phase, snapshot, selectedChildId, snoozed),
    [phase, snapshot, selectedChildId, snoozed],
  );

  const selectChild = useCallback(
    (childId: string) => setSelectedChildId(childId),
    [],
  );
  const snoozeCheckIn = useCallback(
    (conversationId: string) =>
      setSnoozed((prev) => new Set(prev).add(conversationId)),
    [],
  );
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { model, selectChild, snoozeCheckIn, retry };
};
