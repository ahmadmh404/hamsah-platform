import { Hono } from "hono";
import { clerkMiddleware } from "./middleware/clerk";
import { errorHandler } from "./middleware/error";
import { rateLimitMiddleware } from "./middleware/rate-limit";
import { loggingMiddleware } from "./middleware/logging";
import { healthRoute } from "./routes/health";
import { createHomeRoutes } from "./features/home/presentation/route";
import { createHomeRepository } from "./features/home/infrastructure/repository";
import { createGetHome } from "./features/home/application/home";
import { createChildrenRoutes } from "./features/children/presentation/route";
import { createChildrenService } from "./features/children/application/children";
import {
  createChildrenRepository,
  createDeleteAuthorization,
} from "./features/children/infrastructure/repository";
import { db } from "./db";

const app = new Hono();

app.use("*", loggingMiddleware());
app.route("/health", healthRoute);

app.use("*", clerkMiddleware());
app.use("*", rateLimitMiddleware());
app.onError(errorHandler);
const getHome = createGetHome(createHomeRepository(db));
const childrenRepository = createChildrenRepository(db);
const childrenService = createChildrenService(
  childrenRepository,
  createDeleteAuthorization(db),
);
app.route("/api/home", createHomeRoutes(getHome));
app.route("/api/children", createChildrenRoutes(childrenService));

export default app;
export type AppType = typeof app;
