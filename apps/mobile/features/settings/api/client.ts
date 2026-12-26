import {
  SettingsResponseSchema,
  UpdateSettingsRequestSchema,
  type SettingsResponse,
  type UpdateSettingsRequest,
} from "@hamsa/contracts";
import { apiRequest, type ClerkTokenGetter } from "@/lib/api/request";

export function fetchSettings(
  getToken: ClerkTokenGetter,
): Promise<SettingsResponse> {
  return apiRequest(getToken, "/api/settings", SettingsResponseSchema, {
    fallback: "تعذر تحميل الإعدادات",
  });
}

export function updateSettings(
  getToken: ClerkTokenGetter,
  changes: UpdateSettingsRequest,
): Promise<SettingsResponse> {
  const body = UpdateSettingsRequestSchema.parse(changes);
  return apiRequest(getToken, "/api/settings", SettingsResponseSchema, {
    method: "PATCH",
    body,
    fallback: "تعذر حفظ الإعدادات",
  });
}
