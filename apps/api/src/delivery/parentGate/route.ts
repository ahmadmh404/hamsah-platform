import { Hono } from "hono";

export const parentGateRoutes = new Hono().post("/", async (c) => {
  throw new Error("Not implemented");
});
