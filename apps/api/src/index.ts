import { Hono } from "hono";
import { clerkMiddleware } from "./middleware/clerk";
import { errorHandler } from "./middleware/error";
import { rateLimitMiddleware } from "./middleware/rate-limit";
import { loggingMiddleware } from "./middleware/logging";
import { corsMiddleware } from "./middleware/cors";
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
import { createParentGateRoutes } from "./features/parent-gate/presentation/route";
import { createParentGateService } from "./features/parent-gate/application/parent-gate";
import { createParentGateRepository } from "./features/parent-gate/infrastructure/repository";
import {
  gateHasher,
  gateIds,
  gateTokenSigner,
} from "./features/parent-gate/infrastructure/crypto";
import { createSettingsRoutes } from "./features/settings/presentation/route";
import { createSettingsService } from "./features/settings/application/settings";
import { createSettingsRepository } from "./features/settings/infrastructure/repository";
import { createIntakeRoutes } from "./features/intake/presentation/route";
import {
  createIntakeService,
  createSubmitRateLimiter,
} from "./features/intake/application/intake";
import {
  createIntakeRepository,
  createPassingScreeningPort,
} from "./features/intake/infrastructure/repository";
import { db } from "./db";

const app = new Hono();

const cors = corsMiddleware();
if (cors) app.use("*", cors);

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
const parentGateService = createParentGateService({
  repository: createParentGateRepository(db),
  clock: { now: () => new Date() },
  ids: gateIds,
  hasher: gateHasher,
  signer: gateTokenSigner,
});
const settingsService = createSettingsService(createSettingsRepository(db));
const intakeClock = { now: () => new Date() };
const intakeService = createIntakeService({
  repository: createIntakeRepository(db),
  screening: createPassingScreeningPort(),
  rateLimiter: createSubmitRateLimiter(intakeClock),
  clock: intakeClock,
});
app.route("/api/home", createHomeRoutes(getHome));
app.route("/api/children", createChildrenRoutes(childrenService));
app.route("/api/children", createIntakeRoutes(intakeService));
app.route("/api/gate", createParentGateRoutes(parentGateService));
app.route("/api/settings", createSettingsRoutes(settingsService));

export default app;
export type AppType = typeof app;
