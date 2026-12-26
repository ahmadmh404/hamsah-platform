import type { ParentGateChallenge } from "@hamsa/contracts";
import type { ClerkUserId, ParentId } from "../../home/application/home";
import {
  GATE_CHALLENGE_TTL_SECONDS,
  GATE_COOLDOWN_SECONDS,
  GATE_MAX_ATTEMPTS,
  GATE_TOKEN_TTL_SECONDS,
  generateGateChallenge,
} from "../domain/number-words";

export interface GateStateSnapshot {
  readonly failedAttempts: number;
  readonly cooldownUntil: Date | null;
}

export interface GateChallengeRecord {
  readonly challengeId: string;
  readonly parentId: ParentId;
  readonly question: string;
  readonly answerHash: string;
  readonly choices: readonly string[];
  readonly expiresAt: Date;
  readonly consumed: boolean;
}

export interface NewGateChallengeRecord {
  readonly challengeId: string;
  readonly question: string;
  readonly answerHash: string;
  readonly choices: readonly string[];
  readonly expiresAt: Date;
}

export interface ParentGateRepository {
  ensureParent(clerkUserId: ClerkUserId): Promise<ParentId>;
  getState(parentId: ParentId): Promise<GateStateSnapshot>;
  recordFailure(
    parentId: ParentId,
    failedAttempts: number,
    cooldownUntil: Date | null,
  ): Promise<void>;
  resetFailures(parentId: ParentId): Promise<void>;
  deactivateActiveChallenges(parentId: ParentId, now: Date): Promise<void>;
  createChallenge(
    parentId: ParentId,
    record: NewGateChallengeRecord,
  ): Promise<void>;
  findOwnedChallenge(
    parentId: ParentId,
    challengeId: string,
  ): Promise<GateChallengeRecord | null>;
  consumeChallenge(
    parentId: ParentId,
    challengeId: string,
    now: Date,
  ): Promise<boolean>;
  issueToken(args: {
    readonly jti: string;
    readonly parentId: ParentId;
    readonly expiresAt: Date;
    readonly token: string;
  }): Promise<void>;
}

export interface GateClock {
  now(): Date;
}

export interface GateIds {
  uuid(): string;
}

export interface GateHasher {
  hash(value: string): string;
}

export interface GateTokenSigner {
  sign(payload: {
    readonly jti: string;
    readonly parentId: ParentId;
    readonly expiresAt: Date;
  }): string;
}

export type GateResult =
  | {
      readonly status: "passed";
      readonly gateToken: string;
      readonly expiresAt: string;
    }
  | {
      readonly status: "wrong";
      readonly challenge: ParentGateChallenge;
      readonly attemptsRemaining: number;
    }
  | {
      readonly status: "locked";
      readonly challenge: ParentGateChallenge;
      readonly cooldownSecondsRemaining: number;
    };

export class GateCooldownActiveError extends Error {
  readonly cooldownSecondsRemaining: number;
  constructor(cooldownSecondsRemaining: number) {
    super("Parent Gate is cooling down");
    this.name = "GateCooldownActiveError";
    this.cooldownSecondsRemaining = cooldownSecondsRemaining;
  }
}

export class GateChallengeNotFoundError extends Error {
  constructor() {
    super("Gate challenge not found");
    this.name = "GateChallengeNotFoundError";
  }
}

export interface ParentGateDependencies {
  readonly repository: ParentGateRepository;
  readonly clock: GateClock;
  readonly ids: GateIds;
  readonly hasher: GateHasher;
  readonly signer: GateTokenSigner;
  readonly random?: () => number;
}

function secondsUntil(now: Date, until: Date | null): number {
  if (!until) return 0;
  const remaining = Math.ceil((until.getTime() - now.getTime()) / 1000);
  return Math.max(0, remaining);
}

export function createParentGateService(deps: ParentGateDependencies) {
  const { repository, clock, ids, hasher, signer } = deps;
  const random = deps.random ?? Math.random;

  const issueChallenge = async (
    parentId: ParentId,
  ): Promise<ParentGateChallenge> => {
    const now = clock.now();
    const state = await repository.getState(parentId);
    const cooldown = secondsUntil(now, state.cooldownUntil);
    if (cooldown > 0) throw new GateCooldownActiveError(cooldown);

    const generated = generateGateChallenge(random);
    const challengeId = ids.uuid();
    const expiresAt = new Date(
      now.getTime() + GATE_CHALLENGE_TTL_SECONDS * 1000,
    );
    await repository.deactivateActiveChallenges(parentId, now);
    await repository.createChallenge(parentId, {
      challengeId,
      question: generated.prompt,
      answerHash: hasher.hash(generated.answerWord),
      choices: generated.choices,
      expiresAt,
    });
    return {
      challengeId,
      prompt: generated.prompt,
      choices: [...generated.choices],
      attemptsRemaining: Math.max(0, GATE_MAX_ATTEMPTS - state.failedAttempts),
      cooldownSecondsRemaining: 0,
    };
  };

  const refreshChallenge = async (
    parentId: ParentId,
    attemptsRemaining: number,
    cooldownSecondsRemaining: number,
  ): Promise<ParentGateChallenge> => {
    const now = clock.now();
    const generated = generateGateChallenge(random);
    const challengeId = ids.uuid();
    const expiresAt = new Date(
      now.getTime() + GATE_CHALLENGE_TTL_SECONDS * 1000,
    );
    await repository.deactivateActiveChallenges(parentId, now);
    await repository.createChallenge(parentId, {
      challengeId,
      question: generated.prompt,
      answerHash: hasher.hash(generated.answerWord),
      choices: generated.choices,
      expiresAt,
    });
    return {
      challengeId,
      prompt: generated.prompt,
      choices: [...generated.choices],
      attemptsRemaining,
      cooldownSecondsRemaining,
    };
  };

  return {
    start: async (clerkId: ClerkUserId): Promise<ParentGateChallenge> => {
      const parent = await repository.ensureParent(clerkId);
      return issueChallenge(parent);
    },
    verify: async (
      clerkId: ClerkUserId,
      challengeId: string,
      choiceIndex: number,
    ): Promise<GateResult> => {
      const parent = await repository.ensureParent(clerkId);
      const now = clock.now();
      const state = await repository.getState(parent);
      const cooldown = secondsUntil(now, state.cooldownUntil);
      if (cooldown > 0) throw new GateCooldownActiveError(cooldown);

      const challenge = await repository.findOwnedChallenge(
        parent,
        challengeId,
      );
      if (!challenge) throw new GateChallengeNotFoundError();
      if (challenge.consumed || challenge.expiresAt.getTime() <= now.getTime())
        throw new GateChallengeNotFoundError();

      const chosen = challenge.choices[choiceIndex];
      if (chosen === undefined) throw new GateChallengeNotFoundError();

      const isCorrect = hasher.hash(chosen) === challenge.answerHash;
      if (isCorrect) {
        const consumed = await repository.consumeChallenge(
          parent,
          challengeId,
          now,
        );
        if (!consumed) throw new GateChallengeNotFoundError();
        await repository.resetFailures(parent);
        const jti = ids.uuid();
        const expiresAt = new Date(
          now.getTime() + GATE_TOKEN_TTL_SECONDS * 1000,
        );
        const token = signer.sign({ jti, parentId: parent, expiresAt });
        await repository.issueToken({
          jti,
          parentId: parent,
          expiresAt,
          token,
        });
        return {
          status: "passed",
          gateToken: token,
          expiresAt: expiresAt.toISOString(),
        };
      }

      await repository.consumeChallenge(parent, challengeId, now);
      const failedAttempts = state.failedAttempts + 1;
      if (failedAttempts >= GATE_MAX_ATTEMPTS) {
        const cooldownUntil = new Date(
          now.getTime() + GATE_COOLDOWN_SECONDS * 1000,
        );
        await repository.recordFailure(parent, 0, cooldownUntil);
        const next = await refreshChallenge(
          parent,
          GATE_MAX_ATTEMPTS,
          GATE_COOLDOWN_SECONDS,
        );
        return {
          status: "locked",
          challenge: next,
          cooldownSecondsRemaining: GATE_COOLDOWN_SECONDS,
        };
      }
      await repository.recordFailure(parent, failedAttempts, null);
      const attemptsRemaining = Math.max(0, GATE_MAX_ATTEMPTS - failedAttempts);
      const next = await refreshChallenge(parent, attemptsRemaining, 0);
      return { status: "wrong", challenge: next, attemptsRemaining };
    },
  };
}

export type ParentGateService = ReturnType<typeof createParentGateService>;
