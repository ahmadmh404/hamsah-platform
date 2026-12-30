import { ErrorResponseSchema } from "@hamsa/contracts";

export type ClerkTokenGetter = (options?: {
  skipCache?: boolean;
}) => Promise<string | null>;

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ApiRequestOptions {
  readonly method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  readonly body?: unknown;
  readonly headers?: Record<string, string>;
  /** Arabic fallback message used when the error body is not the shared contract. */
  readonly fallback: string;
}

interface SchemaLike<T> {
  safeParse(value: unknown): { success: true; data: T } | { success: false };
}

function getApiBaseUrl(): string {
  const value = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!value) throw new ApiError("internal", "الخدمة غير متاحة", 0);
  return value;
}

function buildHeaders(
  token: string,
  options: ApiRequestOptions,
): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
    ...(options.body === undefined
      ? {}
      : { "Content-Type": "application/json" }),
    ...options.headers,
  };
}

/**
 * One authenticated JSON request: Clerk token, one uncached retry after 401,
 * shared Arabic error contract, and strict response validation.
 */
export async function apiRequest<T>(
  getToken: ClerkTokenGetter,
  path: string,
  schema: SchemaLike<T>,
  options: ApiRequestOptions,
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const method = options.method ?? "GET";
  const init = (token: string): RequestInit => ({
    method,
    headers: buildHeaders(token, options),
    ...(options.body === undefined
      ? {}
      : { body: JSON.stringify(options.body) }),
  });

  const run = async (token: string) => {
    try {
      return await fetch(`${baseUrl}${path}`, init(token));
    } catch {
      throw new ApiError("internal", options.fallback, 0);
    }
  };

  let token = await getToken();
  if (!token) throw new ApiError("unauthenticated", "انتهت الجلسة", 401);

  let response = await run(token);
  if (response.status === 401) {
    // One uncached-token retry per request, then surface unauthenticated.
    token = await getToken({ skipCache: true });
    if (token) response = await run(token);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ApiError("internal", options.fallback, response.status);
  }

  if (!response.ok) {
    const parsedError = ErrorResponseSchema.safeParse(body);
    throw new ApiError(
      parsedError.success ? parsedError.data.error.code : "internal",
      parsedError.success
        ? parsedError.data.error.message_ar
        : options.fallback,
      response.status,
      parsedError.success ? parsedError.data.error.fields : undefined,
    );
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success)
    throw new ApiError("internal", options.fallback, response.status);
  return parsed.data;
}
