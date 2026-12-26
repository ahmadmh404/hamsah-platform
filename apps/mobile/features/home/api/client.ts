import {
  ChildrenListResponseSchema,
  HomeResponseSchema,
  type ChildrenListResponse,
  type HomeResponse,
} from "@hamsa/contracts";
import { ApiError, apiRequest, type ClerkTokenGetter } from "@/lib/api/request";

export type { ClerkTokenGetter };

/** Home API error; kept as the exported name used by existing callers. */
export class HomeApiError extends ApiError {}

export function fetchChildren(
  getToken: ClerkTokenGetter,
): Promise<ChildrenListResponse> {
  return apiRequest(getToken, "/api/children", ChildrenListResponseSchema, {
    fallback: "تعذر تحميل قائمة الأطفال",
  }).catch(rethrowAsHomeError);
}

export function fetchHome(
  getToken: ClerkTokenGetter,
  childId?: string,
): Promise<HomeResponse> {
  const path = childId
    ? `/api/home?childId=${encodeURIComponent(childId)}`
    : "/api/home";

  return apiRequest(getToken, path, HomeResponseSchema, {
    fallback: "تعذر تحميل الصفحة الرئيسية",
  }).catch(rethrowAsHomeError);
}

export const fetchChildHome = fetchHome;

function rethrowAsHomeError(error: unknown): never {
  if (error instanceof HomeApiError) throw error;
  if (error instanceof ApiError) {
    throw new HomeApiError(
      error.code,
      error.message,
      error.status,
      error.fields,
    );
  }
  throw error;
}
