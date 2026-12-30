import {
  ChildrenListResponseSchema,
  HomeResponseSchema,
  type ChildrenListResponse,
  type HomeResponse,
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

export function fetchHome(
  getToken: ClerkTokenGetter,
  childId?: string,
): Promise<HomeResponse> {
  const path = childId
    ? `/api/home?childId=${encodeURIComponent(childId)}`
    : "/api/home";

  return apiRequest(getToken, path, HomeResponseSchema, {
    fallback: "تعذر تحميل الصفحة الرئيسية",
  });
}

export const fetchChildHome = fetchHome;
