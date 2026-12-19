import { Hono } from "hono";

export const intakeRoutes = new Hono().post("/", async (c) => {
  throw new Error("Not implemented");
});
