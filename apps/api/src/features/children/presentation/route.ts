import {
  ChildIdParamsSchema,
  ChildResponseSchema,
  ChildrenListResponseSchema,
  CreateChildRequestSchema,
  DeleteChildResponseSchema,
  EmptyQuerySchema,
  UpdateChildRequestSchema,
} from "@hamsa/contracts";
import { Hono } from "hono";
import {
  ConflictError,
  GateRequiredError,
  NotFoundError,
  ValidationError,
} from "../../../errors";
import { getAuth } from "../../../middleware/clerk";
import { clerkUserId } from "../../home/application/home";
import {
  ChildLimitReachedError,
  DeleteAuthorizationRequiredError,
  type ChildrenService,
} from "../application/children";

const CHILD_NOT_FOUND_MESSAGE = "لا يوجد هذا الطفل";

function toChildSummary(child: {
  readonly childId: string;
  readonly firstName: string | null;
  readonly ageYears: 3 | 4 | 5;
}) {
  return {
    childId: child.childId,
    firstName: child.firstName,
    ageYears: child.ageYears,
  };
}

export function createChildrenRoutes(service: ChildrenService) {
  return new Hono()
    .get("/", async (c) => {
      if (!EmptyQuerySchema.safeParse(c.req.query()).success)
        throw new ValidationError();
      const result = ChildrenListResponseSchema.parse({
        items: (await service.list(clerkUserId(getAuth(c).userId))).map(
          toChildSummary,
        ),
      });
      return c.json(result, 200);
    })
    .post("/", async (c) => {
      const input = CreateChildRequestSchema.safeParse(
        await c.req.json().catch(() => undefined),
      );
      if (!input.success) throw new ValidationError();
      try {
        const result = ChildResponseSchema.parse(
          await service.create(clerkUserId(getAuth(c).userId), {
            firstName: input.data.firstName ?? null,
            ageYears: input.data.ageYears,
            gender: input.data.gender ?? null,
          }),
        );
        return c.json(result, 201);
      } catch (error) {
        if (error instanceof ChildLimitReachedError)
          throw new ConflictError("لا يمكن إضافة أكثر من خمسة أطفال");
        throw error;
      }
    })
    .get("/:childId", async (c) => {
      const params = ChildIdParamsSchema.safeParse(c.req.param());
      if (!params.success) throw new ValidationError();
      const child = await service.get(
        clerkUserId(getAuth(c).userId),
        params.data.childId,
      );
      if (!child) throw new NotFoundError(CHILD_NOT_FOUND_MESSAGE);
      return c.json(ChildResponseSchema.parse(child), 200);
    })
    .patch("/:childId", async (c) => {
      const params = ChildIdParamsSchema.safeParse(c.req.param());
      const input = UpdateChildRequestSchema.safeParse(
        await c.req.json().catch(() => undefined),
      );
      if (!params.success || !input.success) throw new ValidationError();
      const child = await service.update(
        clerkUserId(getAuth(c).userId),
        params.data.childId,
        input.data,
      );
      if (!child) throw new NotFoundError(CHILD_NOT_FOUND_MESSAGE);
      return c.json(ChildResponseSchema.parse(child), 200);
    })
    .delete("/:childId", async (c) => {
      const params = ChildIdParamsSchema.safeParse(c.req.param());
      if (!params.success) throw new ValidationError();
      try {
        const deleted = await service.delete(
          clerkUserId(getAuth(c).userId),
          params.data.childId,
          c.req.header("X-Gate-Token"),
        );
        if (!deleted) throw new NotFoundError(CHILD_NOT_FOUND_MESSAGE);
      } catch (error) {
        if (error instanceof DeleteAuthorizationRequiredError)
          throw new GateRequiredError();
        throw error;
      }
      return c.json(DeleteChildResponseSchema.parse({ ok: true }), 200);
    });
}
