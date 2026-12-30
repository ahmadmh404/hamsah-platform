import {
  ChildResponseSchema,
  ChildrenListResponseSchema,
  CreateChildRequestSchema,
  DeleteChildResponseSchema,
  UpdateChildRequestSchema,
  type ChildResponse,
  type ChildrenListResponse,
  type CreateChildRequest,
  type UpdateChildRequest,
} from "@hamsa/contracts";
import { apiRequest, type ClerkTokenGetter } from "@/lib/api/request";

export type { ClerkTokenGetter };

export function fetchChildren(
  getToken: ClerkTokenGetter,
): Promise<ChildrenListResponse> {
  return apiRequest(getToken, "/api/children", ChildrenListResponseSchema, {
    fallback: "تعذر تحميل قائمة الأطفال",
  });
}

export function fetchChild(
  getToken: ClerkTokenGetter,
  childId: string,
): Promise<ChildResponse> {
  return apiRequest(
    getToken,
    `/api/children/${encodeURIComponent(childId)}`,
    ChildResponseSchema,
    { fallback: "تعذر تحميل بيانات الطفل" },
  );
}

export function createChild(
  getToken: ClerkTokenGetter,
  input: CreateChildRequest,
): Promise<ChildResponse> {
  const body = CreateChildRequestSchema.parse(input);
  return apiRequest(getToken, "/api/children", ChildResponseSchema, {
    method: "POST",
    body,
    fallback: "تعذر حفظ بيانات الطفل",
  });
}

export function updateChild(
  getToken: ClerkTokenGetter,
  childId: string,
  changes: UpdateChildRequest,
): Promise<ChildResponse> {
  const body = UpdateChildRequestSchema.parse(changes);
  return apiRequest(
    getToken,
    `/api/children/${encodeURIComponent(childId)}`,
    ChildResponseSchema,
    {
      method: "PATCH",
      body,
      fallback: "تعذر حفظ بيانات الطفل",
    },
  );
}

/**
 * Uses the shared delete contract only; the extra gate token travels in
 * `X-Gate-Token` and is never stored or logged.
 */
export function deleteChild(
  getToken: ClerkTokenGetter,
  childId: string,
  gateToken: string,
): Promise<{ ok: true }> {
  return apiRequest(
    getToken,
    `/api/children/${encodeURIComponent(childId)}`,
    DeleteChildResponseSchema,
    {
      method: "DELETE",
      headers: { "X-Gate-Token": gateToken },
      fallback: "تعذر حذف الطفل الآن",
    },
  );
}
