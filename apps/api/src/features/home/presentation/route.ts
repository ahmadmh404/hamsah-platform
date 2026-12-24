import { HomeQuerySchema, HomeResponseSchema } from "@hamsa/contracts";
import { Hono } from "hono";
import { NotFoundError, ValidationError } from "../../../errors";
import { getAuth } from "../../../middleware/clerk";
import {
  childId,
  clerkUserId,
  HomeChildNotFoundError,
  type GetHome,
} from "../application/home";

export function createHomeRoutes(getHome: GetHome) {
  return new Hono().get("/", async (c) => {
    const query = HomeQuerySchema.safeParse(c.req.query());
    if (!query.success)
      throw new ValidationError(undefined, "معاملات الصفحة الرئيسية غير صحيحة");
    try {
      const result = await getHome.execute(
        clerkUserId(getAuth(c).userId),
        query.data.childId ? childId(query.data.childId) : undefined,
      );
      return c.json(HomeResponseSchema.parse(result), 200);
    } catch (error) {
      if (error instanceof HomeChildNotFoundError)
        throw new NotFoundError("لا يوجد هذا الطفل");
      throw error;
    }
  });
}
