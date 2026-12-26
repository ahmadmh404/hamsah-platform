import {
  ErrorResponseSchema,
  GateChallengeCreateResponseSchema,
  GateChallengeParamsSchema,
  VerifyGateRequestSchema,
  VerifyGateResponseSchema,
} from "@hamsa/contracts";
import { Hono } from "hono";
import { NotFoundError, ValidationError } from "../../../errors";
import { getAuth } from "../../../middleware/clerk";
import { clerkUserId } from "../../home/application/home";
import {
  GateChallengeNotFoundError,
  GateCooldownActiveError,
  type ParentGateService,
} from "../application/parent-gate";

const GATE_NOT_FOUND_MESSAGE = "لا يوجد تحدي بوابة الوالدين";

function cooldownResponse(seconds: number) {
  return ErrorResponseSchema.parse({
    error: {
      code: "gate_cooldown",
      message_ar: "يرجى الانتظار قبل المحاولة مرة أخرى",
      fields: { cooldownSecondsRemaining: String(seconds) },
    },
  });
}

export function createParentGateRoutes(service: ParentGateService) {
  return new Hono()
    .post("/challenges", async (c) => {
      try {
        const challenge = await service.start(clerkUserId(getAuth(c).userId));
        return c.json(GateChallengeCreateResponseSchema.parse(challenge), 201);
      } catch (error) {
        if (error instanceof GateCooldownActiveError) {
          c.header(
            "X-Gate-Cooldown-Seconds",
            String(error.cooldownSecondsRemaining),
          );
          return c.json(cooldownResponse(error.cooldownSecondsRemaining), 429);
        }
        throw error;
      }
    })
    .post("/challenges/:challengeId/verify", async (c) => {
      const params = GateChallengeParamsSchema.safeParse(c.req.param());
      const body = VerifyGateRequestSchema.safeParse(
        await c.req.json().catch(() => undefined),
      );
      if (!params.success || !body.success) throw new ValidationError();
      try {
        const result = await service.verify(
          clerkUserId(getAuth(c).userId),
          params.data.challengeId,
          body.data.choiceIndex,
        );
        return c.json(VerifyGateResponseSchema.parse(result), 200);
      } catch (error) {
        if (error instanceof GateCooldownActiveError) {
          c.header(
            "X-Gate-Cooldown-Seconds",
            String(error.cooldownSecondsRemaining),
          );
          return c.json(cooldownResponse(error.cooldownSecondsRemaining), 429);
        }
        if (error instanceof GateChallengeNotFoundError)
          throw new NotFoundError(GATE_NOT_FOUND_MESSAGE);

        throw error;
      }
    });
}
