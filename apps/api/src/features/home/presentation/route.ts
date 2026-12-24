import { HomeQuerySchema, HomeResponseSchema } from "@hamsa/contracts";
import { Hono } from "hono";
import { ValidationError } from "../../../errors";
import { getAuth } from "../../../middleware/clerk";
import { clerkUserId, type GetHome } from "../application/home";

export function createHomeRoutes(getHome: GetHome) {
  return new Hono().get("/", async (c) => {
    const query = HomeQuerySchema.safeParse(c.req.query());
    if (!query.success)
      throw new ValidationError(undefined, "معاملات الصفحة الرئيسية غير صحيحة");
    const result = await getHome.execute(clerkUserId(getAuth(c).userId));
    return c.json(HomeResponseSchema.parse(result), 200);
  });
}
