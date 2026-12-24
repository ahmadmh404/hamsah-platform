import { Hono } from "hono";
import { clerkMiddleware } from "./middleware/clerk";
import { errorHandler } from "./middleware/error";
import { rateLimitMiddleware } from "./middleware/rate-limit";
import { loggingMiddleware } from "./middleware/logging";
import { healthRoute } from "./routes/health";
import { createHomeRoutes } from "./features/home/presentation/route";
import { createHomeRepository } from "./features/home/infrastructure/repository";
import { createGetHome } from "./features/home/application/home";
import { db } from "./db";

const app = new Hono();

app.use("*", loggingMiddleware());
app.route("/health", healthRoute);

app.use("*", clerkMiddleware());
app.use("*", rateLimitMiddleware());
app.onError(errorHandler);
const getHome = createGetHome(createHomeRepository(db));
app.route("/api/home", createHomeRoutes(getHome));

export default app;
export type AppType = typeof app;
