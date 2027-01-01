import { useCallback, useState } from "react";

/**
 * Home's local, in-session state: the check-in snooze set. The selected child
 * lives in `useSelectedChild` because it must survive route remounts and
 * app reloads.
 */
export function useHomeSelection() {
  const [snoozedCheckInIds, setSnoozedCheckInIds] = useState<
    ReadonlySet<string>
  >(() => new Set());

  const snoozeCheckIn = useCallback((conversationId: string) => {
    setSnoozedCheckInIds((previous) => new Set(previous).add(conversationId));
  }, []);

  const reset = useCallback(() => {
    setSnoozedCheckInIds(new Set());
  }, []);

  return {
    snoozedCheckInIds,
    snoozeCheckIn,
    reset,
  };
}
