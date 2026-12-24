import assert from "node:assert/strict";
import app from "../apps/api/src/index.ts";
import {
  ErrorResponseSchema,
  HealthResponseSchema,
} from "../packages/contracts/src/index.ts";

const honoApp = app.default ?? app;
const healthResponse = await honoApp.request("/health");
assert.equal(healthResponse.status, 200);
const healthPayload = await healthResponse.json();
assert.doesNotThrow(
  () => HealthResponseSchema.parse(healthPayload),
  "GET /health must satisfy HealthResponseSchema",
);

const unauthenticatedResponse = await honoApp.request(
  "/protected-contract-check",
);
assert.equal(unauthenticatedResponse.status, 401);
const errorPayload = await unauthenticatedResponse.json();
assert.doesNotThrow(
  () => ErrorResponseSchema.parse(errorPayload),
  "Unauthenticated API response must satisfy ErrorResponseSchema",
);

console.log(
  "Contract drift check passed (health and unauthenticated error responses).",
);
