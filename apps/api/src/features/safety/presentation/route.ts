import { Hono } from "hono";
import {
  EmptyQuerySchema,
  SafetyReadParamsSchema,
  SafetyReadResponseSchema,
  SupportCardSchema,
} from "@hamsa/contracts";
import { NotFoundError, ValidationError } from "../../../errors";
import { getAuth } from "../../../middleware/clerk";
import { clerkUserId } from "../../home/application/home";
import {
  conversationId,
  SafetyConversationNotFoundError,
  SafetyConversationNotSupportableError,
  type SafetyService,
} from "../application/safety";

const CONVERSATION_NOT_FOUND_MESSAGE = "لا يوجد هذا الموقف";

export function createSafetyRoutes(service: SafetyService) {
  return new Hono()
    .get("/:conversationId", async (c) => {
      const params = SafetyReadParamsSchema.safeParse(c.req.param());
      if (!params.success || !EmptyQuerySchema.safeParse(c.req.query()).success)
        throw new ValidationError();
      try {
        const result = await service.readSafety(
          clerkUserId(getAuth(c).userId),
          conversationId(params.data.conversationId),
        );
        return c.json(SafetyReadResponseSchema.parse(result), 200);
      } catch (error) {
        if (
          error instanceof SafetyConversationNotFoundError ||
          error instanceof SafetyConversationNotSupportableError
        )
          throw new NotFoundError(CONVERSATION_NOT_FOUND_MESSAGE);
        throw error;
      }
    })
    .get("/:conversationId/support", async (c) => {
      const params = SafetyReadParamsSchema.safeParse(c.req.param());
      if (!params.success || !EmptyQuerySchema.safeParse(c.req.query()).success)
        throw new ValidationError();
      try {
        const card = await service.readSupportCard(
          clerkUserId(getAuth(c).userId),
          conversationId(params.data.conversationId),
        );
        return c.json(SupportCardSchema.parse(card), 200);
      } catch (error) {
        if (
          error instanceof SafetyConversationNotFoundError ||
          error instanceof SafetyConversationNotSupportableError
        )
          throw new NotFoundError(CONVERSATION_NOT_FOUND_MESSAGE);
        throw error;
      }
    });
}
