import { Hono } from "hono";

export const checkInRoutes = new Hono().get("/", async (c) => {
  throw new Error("Not implemented");
});
