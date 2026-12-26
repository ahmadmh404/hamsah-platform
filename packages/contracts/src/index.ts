import { z } from "zod";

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

export const ErrorCodeSchema = z.enum([
  "unauthenticated",
  "not_found",
  "validation",
  "age_out_of_scope",
  "gate_required",
  "gate_cooldown",
  "conflict",
  "rate_limited",
  "internal",
]);
export type ErrorCode = z.infer<typeof ErrorCodeSchema>;

export const ErrorResponseSchema = z
  .object({
    error: z
      .object({
        code: ErrorCodeSchema,
        message_ar: z.string(),
        fields: z.record(z.string(), z.string()).optional(),
      })
      .strict(),
  })
  .strict();

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

export const HealthResponseSchema = z
  .object({
    status: z.literal("ok"),
    timestamp: z.string().datetime(),
  })
  .strict();

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const SignInRequestSchema = z.object({
  identifier: z.string().email(),
});

export type SignInRequest = z.infer<typeof SignInRequestSchema>;

export const VerifyCodeRequestSchema = z.object({
  code: z.string().length(6),
});

export type VerifyCodeRequest = z.infer<typeof VerifyCodeRequestSchema>;

export const PaginationParamsSchema = z.object({
  limit: z.coerce.number().int().positive().max(100).default(20),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export type PaginationParams = z.infer<typeof PaginationParamsSchema>;

export function PaginatedResponseSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    items: z.array(itemSchema),
    total: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
    offset: z.number().int().nonnegative(),
  });
}

export {
  AgeYearsSchema,
  ChildGenderSchema,
  ChildSummarySchema,
  ChildResponseSchema,
  CreateChildRequestSchema,
  UpdateChildRequestSchema,
  ChildrenListResponseSchema,
  ChildIdParamsSchema,
  EmptyQuerySchema,
  DeleteChildResponseSchema,
  ParentGateTokenHeaderSchema,
  type ChildSummary,
  type ChildResponse,
  type CreateChildRequest,
  type UpdateChildRequest,
  type ChildrenListResponse,
} from "./children/schemas";
export {
  HomeQuerySchema,
  TriggerContextSchema,
  BehaviorTypeSchema,
  ConversationStateSchema,
  StoryStatusSchema,
  ActiveSituationSchema,
  CheckInReminderSchema,
  RecentSituationSchema,
  HomeResponseSchema,
  type TriggerContext,
  type BehaviorType,
  type ConversationState,
  type StoryStatus,
  type ActiveSituation,
  type CheckInReminder,
  type RecentSituation,
  type HomeResponse,
} from "./home/schemas";
export {
  ThemePreferenceSchema,
  ReminderChannelSchema,
  ClockTimeSchema,
  QuietHoursSchema,
  ReminderSettingsSchema,
  SettingsResponseSchema,
  UpdateSettingsRequestSchema,
  SettingsEmptyQuerySchema,
  type ThemePreference,
  type ReminderChannel,
  type ClockTime,
  type QuietHours,
  type ReminderSettings,
  type SettingsResponse,
  type UpdateSettingsRequest,
} from "./settings/schemas";
export {
  GateChoiceCount,
  ParentGateChallengeSchema,
  GateChallengeCreateResponseSchema,
  GateChallengeParamsSchema,
  VerifyGateRequestSchema,
  GatePassedSchema,
  GateWrongSchema,
  GateLockedSchema,
  VerifyGateResponseSchema,
  GateCooldownResponseSchema,
  type ParentGateChallenge,
  type GateChallengeCreateResponse,
  type GateChallengeParams,
  type VerifyGateRequest,
  type GatePassed,
  type GateWrong,
  type GateLocked,
  type VerifyGateResponse,
  type GateCooldownResponse,
} from "./parent-gate/schemas";
export type PaginatedResponse<T> = z.infer<
  ReturnType<typeof PaginatedResponseSchema<z.ZodTypeAny>>
> & { items: T[] };
