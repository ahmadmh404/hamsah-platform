import {
  ChildIdParamsSchema,
  EmptyQuerySchema,
  IntakeDraftOkResponseSchema,
  IntakeDraftResponseSchema,
  SaveIntakeDraftRequestSchema,
  SubmitIntakeRequestSchema,
  SubmitIntakeResponseSchema,
} from "@hamsa/contracts";
import { Hono } from "hono";
import {
  NotFoundError,
  RateLimitedError,
  ValidationError,
} from "../../../errors";
import { getAuth } from "../../../middleware/clerk";
import { childId, clerkUserId } from "../../home/application/home";
import {
  IntakeChildNotFoundError,
  IntakeRateLimitedError,
  type IntakeService,
} from "../application/intake";

const CHILD_NOT_FOUND_MESSAGE = "لا يوجد هذا الطفل";

export function createIntakeRoutes(service: IntakeService) {
  return new Hono()
    .get("/:childId/intake-draft", async (c) => {
      const params = ChildIdParamsSchema.safeParse(c.req.param());
      if (!params.success || !EmptyQuerySchema.safeParse(c.req.query()).success)
        throw new ValidationError();
      try {
        const draft = await service.readDraft(
          clerkUserId(getAuth(c).userId),
          childId(params.data.childId),
        );
        return c.json(IntakeDraftResponseSchema.parse({ draft }), 200);
      } catch (error) {
        if (error instanceof IntakeChildNotFoundError)
          throw new NotFoundError(CHILD_NOT_FOUND_MESSAGE);
        throw error;
      }
    })
    .put("/:childId/intake-draft", async (c) => {
      const params = ChildIdParamsSchema.safeParse(c.req.param());
      const input = SaveIntakeDraftRequestSchema.safeParse(
        await c.req.json().catch(() => undefined),
      );
      if (!params.success || !input.success) throw new ValidationError();
      try {
        await service.saveDraft(
          clerkUserId(getAuth(c).userId),
          childId(params.data.childId),
          input.data,
        );
        return c.json(IntakeDraftOkResponseSchema.parse({ ok: true }), 200);
      } catch (error) {
        if (error instanceof IntakeChildNotFoundError)
          throw new NotFoundError(CHILD_NOT_FOUND_MESSAGE);
        throw error;
      }
    })
    .delete("/:childId/intake-draft", async (c) => {
      const params = ChildIdParamsSchema.safeParse(c.req.param());
      if (!params.success) throw new ValidationError();
      try {
        await service.deleteDraft(
          clerkUserId(getAuth(c).userId),
          childId(params.data.childId),
        );
        return c.json(IntakeDraftOkResponseSchema.parse({ ok: true }), 200);
      } catch (error) {
        if (error instanceof IntakeChildNotFoundError)
          throw new NotFoundError(CHILD_NOT_FOUND_MESSAGE);
        throw error;
      }
    })
    .post("/:childId/situations", async (c) => {
      const params = ChildIdParamsSchema.safeParse(c.req.param());
      const input = SubmitIntakeRequestSchema.safeParse(
        await c.req.json().catch(() => undefined),
      );
      if (!params.success || !input.success) throw new ValidationError();
      try {
        const result = await service.submit(
          clerkUserId(getAuth(c).userId),
          childId(params.data.childId),
          {
            ageAtSituation: input.data.ageAtSituation,
            triggerContext: input.data.triggerContext,
            behaviorType: input.data.behaviorType,
            parentReactions: input.data.parentReactions,
            safetySignals: input.data.safetySignals,
          },
          input.data.optionalNote ?? null,
        );
        // Screening log: the conversation id, the decision code and the reason
        // category only. Never the note, a matched term, the child name or a
        // Clerk id (spec 0010 AC-14).
        console.info(
          JSON.stringify({
            level: "screening",
            requestId: c.get("requestId"),
            conversationId: result.conversationId,
            decision: result.screening.outcome,
            reasonCategory:
              result.screening.outcome === "redirected"
                ? result.screening.reasonCategory
                : null,
          }),
        );
        return c.json(
          SubmitIntakeResponseSchema.parse({
            conversationId: result.conversationId,
            state: result.state,
            next: result.next,
          }),
          201,
        );
      } catch (error) {
        if (error instanceof IntakeChildNotFoundError)
          throw new NotFoundError(CHILD_NOT_FOUND_MESSAGE);
        if (error instanceof IntakeRateLimitedError)
          throw new RateLimitedError();
        throw error;
      }
    });
}
