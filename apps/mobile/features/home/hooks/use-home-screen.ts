import { useCallback, useState } from "react";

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
