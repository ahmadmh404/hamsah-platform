import { createHmac, randomUUID } from "node:crypto";
import type { ParentId } from "../../home/application/home";
import type {
  GateHasher,
  GateIds,
  GateTokenSigner,
} from "../application/parent-gate";

function gateSecret(): string {
  const secret = process.env.GATE_TOKEN_SECRET;
  if (!secret) throw new Error("GATE_TOKEN_SECRET is not configured");
  return secret;
}

export const gateIds: GateIds = { uuid: () => randomUUID() };

export const gateHasher: GateHasher = {
  hash: (value) =>
    createHmac("sha256", gateSecret()).update(value).digest("hex"),
};

/** Signs the same `payload.signature` token shape the delete authorization verifies. */
export const gateTokenSigner: GateTokenSigner = {
  sign: ({ jti, parentId, expiresAt }) => {
    const payload = Buffer.from(
      JSON.stringify({
        jti,
        parentId,
        exp: Math.floor(expiresAt.getTime() / 1000),
      }),
      "utf8",
    ).toString("base64url");
    const signature = createHmac("sha256", gateSecret())
      .update(payload)
      .digest("base64url");
    return `${payload}.${signature}`;
  },
};

export type { ParentId };
