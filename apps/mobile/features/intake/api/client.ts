import {
  IntakeDraftOkResponseSchema,
  IntakeDraftResponseSchema,
  SubmitIntakeResponseSchema,
  type IntakeDraftOkResponse,
  type IntakeDraftPayload,
  type IntakeDraftResponse,
  type SubmitIntakeRequest,
  type SubmitIntakeResponse,
} from "@hamsa/contracts";
import { apiRequest, type ClerkTokenGetter } from "@/lib/api/request";

export type { ClerkTokenGetter };

const fallbackSave = "تعذر حفظ الخطوة";
const fallbackSubmit = "تعذر إرسال الموقف";

function childPath(childId: string): string {
  return `/api/children/${encodeURIComponent(childId)}`;
}

export function fetchIntakeDraft(
  getToken: ClerkTokenGetter,
  childId: string,
): Promise<IntakeDraftResponse> {
  return apiRequest(
    getToken,
    `${childPath(childId)}/intake-draft`,
    IntakeDraftResponseSchema,
    { fallback: "تعذر تحميل المسودة" },
  );
}

export function saveIntakeDraft(
  getToken: ClerkTokenGetter,
  childId: string,
  payload: IntakeDraftPayload,
): Promise<IntakeDraftOkResponse> {
  return apiRequest(
    getToken,
    `${childPath(childId)}/intake-draft`,
    IntakeDraftOkResponseSchema,
    { method: "PUT", body: payload, fallback: fallbackSave },
  );
}

export function deleteIntakeDraft(
  getToken: ClerkTokenGetter,
  childId: string,
): Promise<IntakeDraftOkResponse> {
  return apiRequest(
    getToken,
    `${childPath(childId)}/intake-draft`,
    IntakeDraftOkResponseSchema,
    { method: "DELETE", fallback: fallbackSave },
  );
}

export function submitIntake(
  getToken: ClerkTokenGetter,
  childId: string,
  input: SubmitIntakeRequest,
): Promise<SubmitIntakeResponse> {
  return apiRequest(
    getToken,
    `${childPath(childId)}/situations`,
    SubmitIntakeResponseSchema,
    { method: "POST", body: input, fallback: fallbackSubmit },
  );
}
