import { Hono } from "hono";

export const childrenRoutes = new Hono().get("/", async (c) => {
  throw new Error("Not implemented");
});
