import { Hono } from "hono";

export const storyRoutes = new Hono().get("/", async (c) => {
  throw new Error("Not implemented");
});
