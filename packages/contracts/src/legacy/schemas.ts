import { z } from "zod";

/**
 * Legacy domain schemas kept from the earlier scaffold. They are not used by
 * the feature contracts, which live under their own capability modules
 * (`children`, `home`, `settings`, `parent-gate`, `intake`).
 */
export const ParentSchema = z.object({
  id: z.string().uuid(),
  clerkUserId: z.string(),
  email: z.string().email().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Parent = z.infer<typeof ParentSchema>;

export const ChildSchema = z.object({
  id: z.string().uuid(),
  parentId: z.string().uuid(),
  name: z.string().max(50).nullable(),
  birthDate: z.string().datetime(),
  avatarUrl: z.string().url().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Child = z.infer<typeof ChildSchema>;

export const CreateChildSchema = z.object({
  name: z.string().max(50).optional(),
  birthDate: z.string().datetime(),
});

export type CreateChild = z.infer<typeof CreateChildSchema>;

export const SituationSchema = z.object({
  id: z.string().uuid(),
  childId: z.string().uuid(),
  title: z.string().max(100),
  description: z.string().max(500).nullable(),
  status: z.enum(["active", "completed", "archived"]),
  startedAt: z.string().datetime(),
  completedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Situation = z.infer<typeof SituationSchema>;

export const GuidanceSnapshotSchema = z.object({
  id: z.string().uuid(),
  situationId: z.string().uuid(),
  targetBehavior: z.string(),
  whyItHappens: z.string(),
  alternativeSentences: z.array(z.string()).length(3),
  beforeActions: z.array(z.string()).min(1),
  afterActions: z.array(z.string()).min(1),
  reinforcement: z.string(),
  specialistSigns: z.array(z.string()).min(1),
  reviewedBy: z.string(),
  reviewedAt: z.string().datetime(),
  version: z.number().int().positive(),
  createdAt: z.string().datetime(),
});

export type GuidanceSnapshot = z.infer<typeof GuidanceSnapshotSchema>;

export const GateChallengeSchema = z.object({
  id: z.string().uuid(),
  parentId: z.string().uuid(),
  question: z.string(),
  answerHash: z.string(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type GateChallenge = z.infer<typeof GateChallengeSchema>;

export const CheckInSchema = z.object({
  id: z.string().uuid(),
  situationId: z.string().uuid(),
  parentId: z.string().uuid(),
  dueAt: z.string().datetime(),
  answeredAt: z.string().datetime().nullable(),
  response: z.string().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type CheckIn = z.infer<typeof CheckInSchema>;

export const ContentEntrySchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  ageMinMonths: z.number().int().positive(),
  ageMaxMonths: z.number().int().positive(),
  situationType: z.string(),
  videoUrl: z.string().url().nullable(),
  videoDurationSeconds: z.number().int().positive().nullable(),
  isReleased: z.boolean(),
  guidanceSnapshotId: z.string().uuid().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ContentEntry = z.infer<typeof ContentEntrySchema>;
