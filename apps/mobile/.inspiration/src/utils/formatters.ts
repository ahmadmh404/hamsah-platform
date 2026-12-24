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
