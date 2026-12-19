import { Hono } from "hono";
import { clerkMiddleware } from "./middleware/clerk";
import { errorHandler } from "./middleware/error";
import { rateLimitMiddleware } from "./middleware/rate-limit";
import { loggingMiddleware } from "./middleware/logging";
import { healthRoute } from "./routes/health";

const app = new Hono();

app.use("*", loggingMiddleware());
app.route("/health", healthRoute);

app.use("*", clerkMiddleware());
app.use("*", rateLimitMiddleware());
app.onError(errorHandler);

export default app;
export type AppType = typeof app;
