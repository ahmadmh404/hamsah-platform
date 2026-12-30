import { HTTPException } from "hono/http-exception";
import { Context } from "hono";
import { AppError } from "../errors";

export async function errorHandler(err: Error, c: Context) {
  if (err instanceof AppError) {
    for (const [name, value] of Object.entries(err.responseHeaders()))
      c.header(name, value);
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
    console.error(
      JSON.stringify({
        level: "error",
        requestId: c.get("requestId"),
        operation: `${c.req.method} ${c.req.path}`,
        status: err.status,
        errorName: err.name,
      }),
    );
    return c.json(
      { error: { code: "internal", message_ar: "حدث خطأ غير متوقع" } },
      err.status,
    );
  }

  console.error(
    JSON.stringify({
      level: "error",
      requestId: c.get("requestId"),
      operation: `${c.req.method} ${c.req.path}`,
      status: 500,
      errorName: err.name,
    }),
  );

  return c.json(
    { error: { code: "internal", message_ar: "حدث خطأ غير متوقع" } },
    500,
  );
}
