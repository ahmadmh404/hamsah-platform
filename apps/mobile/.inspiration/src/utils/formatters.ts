import {
  behaviorLabels,
  homeStrings,
  monthNames,
  situationBadgeByState,
  situationBadgeLabels,
  triggerContextLabels,
} from "../data/mockData";
import type {
  BehaviorType,
  ConversationState,
  ISODateString,
  TriggerContext,
} from "../types/domain";

/** «النوم — المماطلة قبل النوم». */
export const formatSituationTitle = (
  context: TriggerContext,
  behavior: BehaviorType,
): string => `${triggerContextLabels[context]} — ${behaviorLabels[behavior]}`;

/** «10 ديسمبر» with Western digits. Returns an empty string for an unparsable date. */
export const formatDayMonth = (iso: ISODateString): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return homeStrings.dayMonth(
    date.getDate(),
    monthNames[date.getMonth()] ?? "",
  );
};

/** «12 ديسمبر 2026» with Western digits. Empty string for an unparsable date. */
export const formatDayMonthYear = (iso: ISODateString): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return homeStrings.dayMonthYear(
    date.getDate(),
    monthNames[date.getMonth()] ?? "",
    date.getFullYear(),
  );
};

/** Closed wins; a due check-in wins over the plain state; otherwise the state decides. */
export const getSituationBadgeLabel = (
  state: ConversationState,
  needsCheckIn: boolean,
): string => {
  if (state === "closed") return situationBadgeLabels.closed;
  if (needsCheckIn) return situationBadgeLabels.awaitingCheckIn;
  return situationBadgeLabels[situationBadgeByState[state]];
};

/** «21:00» → «9:00 م». Western digits. Returns the input unchanged when it is not HH:mm. */
export const formatClock = (hhmm: string): string => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!match) return hhmm;
  const hours = Number(match[1]);
  const minutes = match[2];
  if (hours > 23) return hhmm;
  const twelve = hours % 12 === 0 ? 12 : hours % 12;
  return `${twelve}:${minutes} ${hours >= 12 ? "م" : "ص"}`;
};

export const formatQuietHours = (start: string, end: string): string =>
  `${formatClock(start)} – ${formatClock(end)}`;
