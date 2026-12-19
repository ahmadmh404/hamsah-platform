import { HTTPException } from "hono/http-exception";
import { Context } from "hono";
import { AppError } from "../errors";

export async function errorHandler(err: Error, c: Context) {
  if (err instanceof AppError) {
    return c.json(
      {
        error: {
          code: err.code,
          message_ar: err.messageAr,
          fields: err.fields,
        },
      },
      err.status,
    );
  }

  if (err instanceof HTTPException) {
    return c.json(
      { error: { code: "internal", message_ar: "حدث خطأ غير متوقع" } },
      err.status,
    );
  }

  console.error("Unhandled error:", err);

  return c.json(
    { error: { code: "internal", message_ar: "حدث خطأ غير متوقع" } },
    500,
  );
}
