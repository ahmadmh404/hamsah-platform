import type { ErrorCode } from "@hamsa/contracts";
import type { ContentfulStatusCode } from "hono/utils/http-status";

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly messageAr: string;
  readonly fields: Record<string, string> | undefined;
  readonly status: ContentfulStatusCode;

  constructor(
    code: ErrorCode,
    messageAr: string,
    status: ContentfulStatusCode,
    fields?: Record<string, string>,
  ) {
    super(messageAr);
    this.name = new.target.name;
    this.code = code;
    this.messageAr = messageAr;
    this.status = status;
    this.fields = fields;
  }

  /** Extra response headers the error requires, if any. */
  responseHeaders(): Record<string, string> {
    return {};
  }
}

export class UnauthenticatedError extends AppError {
  constructor(messageAr = "مطلوب تسجيل الدخول") {
    super("unauthenticated", messageAr, 401);
    this.name = "UnauthenticatedError";
  }
}

export class ValidationError extends AppError {
  constructor(fields?: Record<string, string>, messageAr = "بيانات غير صحيحة") {
    super("validation", messageAr, 400, fields);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends AppError {
  constructor(messageAr = "لا يوجد") {
    super("not_found", messageAr, 404);
    this.name = "NotFoundError";
  }
}

export class AgeOutOfScopeError extends AppError {
  constructor(messageAr = "العمر خارج النطاق المتاح") {
    super("age_out_of_scope", messageAr, 400);
    this.name = "AgeOutOfScopeError";
  }
}

export class GateRequiredError extends AppError {
  constructor(messageAr = "مطلوب فتح بوابة الوالدين") {
    super("gate_required", messageAr, 403);
    this.name = "GateRequiredError";
  }
}

export class GateCooldownError extends AppError {
  readonly cooldownSecondsRemaining: number;

  constructor(
    cooldownSecondsRemaining: number,
    messageAr = "يرجى الانتظار قبل المحاولة مرة أخرى",
  ) {
    super("gate_cooldown", messageAr, 429, {
      cooldownSecondsRemaining: String(cooldownSecondsRemaining),
    });
    this.cooldownSecondsRemaining = cooldownSecondsRemaining;
    this.name = "GateCooldownError";
  }

  responseHeaders(): Record<string, string> {
    return {
      "X-Gate-Cooldown-Seconds": String(this.cooldownSecondsRemaining),
    };
  }
}

export class ConflictError extends AppError {
  constructor(messageAr = "تعارض في البيانات") {
    super("conflict", messageAr, 409);
    this.name = "ConflictError";
  }
}

export class RateLimitedError extends AppError {
  constructor(messageAr = "طلبات كثيرة، يرجى المحاولة لاحقًا") {
    super("rate_limited", messageAr, 429);
    this.name = "RateLimitedError";
  }
}

export class InternalServerError extends AppError {
  constructor(messageAr = "حدث خطأ غير متوقع") {
    super("internal", messageAr, 500);
    this.name = "InternalServerError";
  }
}

export const UNAUTHENTICATED = new UnauthenticatedError();
export const VALIDATION = new ValidationError();
export const NOT_FOUND = new NotFoundError();
export const INTERNAL = new InternalServerError();
