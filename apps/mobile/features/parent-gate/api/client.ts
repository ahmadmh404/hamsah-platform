import {
  GateChallengeCreateResponseSchema,
  VerifyGateResponseSchema,
  type VerifyGateResponse,
  type ParentGateChallenge,
} from "@hamsa/contracts";
import { apiRequest, type ClerkTokenGetter } from "@/lib/api/request";

export function startGateChallenge(
  getToken: ClerkTokenGetter,
): Promise<ParentGateChallenge> {
  return apiRequest(
    getToken,
    "/api/gate/challenges",
    GateChallengeCreateResponseSchema,
    { method: "POST", fallback: "تعذر التحقق الآن. يمكنك المحاولة مرة أخرى." },
  );
}

export function verifyGateChallenge(
  getToken: ClerkTokenGetter,
  challengeId: string,
  choiceIndex: number,
): Promise<VerifyGateResponse> {
  return apiRequest(
    getToken,
    `/api/gate/challenges/${encodeURIComponent(challengeId)}/verify`,
    VerifyGateResponseSchema,
    {
      method: "POST",
      body: { choiceIndex },
      fallback: "تعذر التحقق الآن. يمكنك المحاولة مرة أخرى.",
    },
  );
}
