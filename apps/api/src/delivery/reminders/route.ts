import { Hono } from "hono";

export const remindersRoutes = new Hono().post("/", async (c) => {
  throw new Error("Not implemented");
});
