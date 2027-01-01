import {
  SafetyReadResponseSchema,
  SupportCardSchema,
  type SafetyReadResponse,
  type SupportCard,
} from "@hamsa/contracts";
import { ApiError, apiRequest, type ClerkTokenGetter } from "@/lib/api/request";

export type { ClerkTokenGetter };

function conversationPath(conversationId: string): string {
  return `/api/situations/${encodeURIComponent(conversationId)}`;
}

/** Reads the minimal safety result for a conversation (spec 0010 AC-8). */
export function fetchSafety(
  getToken: ClerkTokenGetter,
  conversationId: string,
): Promise<SafetyReadResponse> {
  return apiRequest(
    getToken,
    conversationPath(conversationId),
    SafetyReadResponseSchema,
    { fallback: "تعذر تحميل نتيجة الفحص" },
  );
}

/** OP-11: the support card for a redirected or fallback conversation. */
export function fetchSupportCard(
  getToken: ClerkTokenGetter,
  conversationId: string,
): Promise<SupportCard> {
  return apiRequest(
    getToken,
    `${conversationPath(conversationId)}/support`,
    SupportCardSchema,
    { fallback: "تعذر تحميل صفحة الدعم" },
  );
}

/** True when the API answered that the conversation does not belong here. */
export function isSafetyNotFound(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 404 || error.code === "not_found")
  );
}
