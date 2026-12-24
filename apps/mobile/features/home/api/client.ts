import {
  ChildrenListResponseSchema,
  ErrorResponseSchema,
  HomeResponseSchema,
  type ChildrenListResponse,
  type HomeResponse,
} from "@hamsa/contracts";

export type ClerkTokenGetter = (options?: {
  skipCache?: boolean;
}) => Promise<string | null>;

export class HomeApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "HomeApiError";
  }
}

function getApiBaseUrl(): string {
  const value = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!value) throw new HomeApiError("internal", "الخدمة غير متاحة", 0);
  return value;
}

function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}`, Accept: "application/json" };
}

export function fetchChildren(
  getToken: ClerkTokenGetter,
): Promise<ChildrenListResponse> {
  return request(
    getToken,
    "/api/children",
    ChildrenListResponseSchema,
    "تعذر تحميل قائمة الأطفال",
  );
}

export function fetchHome(
  getToken: ClerkTokenGetter,
  childId?: string,
): Promise<HomeResponse> {
  const path = childId
    ? `/api/home?childId=${encodeURIComponent(childId)}`
    : "/api/home";

  return request(
    getToken,
    path,
    HomeResponseSchema,
    "تعذر تحميل الصفحة الرئيسية",
  );
}

export const fetchChildHome = fetchHome;

async function request<T>(
  getToken: ClerkTokenGetter,
  path: string,
  schema: {
    safeParse(value: unknown): { success: true; data: T } | { success: false };
  },
  fallback: string,
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const execute = (token: string) =>
    fetch(`${baseUrl}${path}`, { headers: authHeaders(token) });

  let token = await getToken();
  if (!token) throw new HomeApiError("unauthenticated", "انتهت الجلسة", 401);

  let response = await execute(token);
  if (response.status === 401) {
    // One uncached-token retry per request, then surface unauthenticated.
    token = await getToken({ skipCache: true });
    if (token) response = await execute(token);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new HomeApiError("internal", fallback, response.status);
  }

  if (!response.ok) {
    const parsedError = ErrorResponseSchema.safeParse(body);
    throw new HomeApiError(
      parsedError.success ? parsedError.data.error.code : "internal",
      parsedError.success ? parsedError.data.error.message_ar : fallback,
      response.status,
    );
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success)
    throw new HomeApiError("internal", fallback, response.status);
  return parsed.data;
}
