import { z } from "zod";

export const AgeYearsSchema = z.union([
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const ChildGenderSchema = z.enum(["boy", "girl"]);

export const ChildSummarySchema = z.strictObject({
  childId: z.string().uuid(),
  firstName: z.string().max(20).nullable(),
  ageYears: AgeYearsSchema,
});

export type ChildSummary = z.infer<typeof ChildSummarySchema>;

export const ChildResponseSchema = z.strictObject({
  ...ChildSummarySchema.shape,
  gender: ChildGenderSchema.nullable(),
});
export type ChildResponse = z.infer<typeof ChildResponseSchema>;

const ChildNameInputSchema = z.string().trim().min(1).max(20).nullable();
export const CreateChildRequestSchema = z.strictObject({
  firstName: ChildNameInputSchema.optional(),
  ageYears: AgeYearsSchema,
  gender: ChildGenderSchema.nullable().optional(),
});
export type CreateChildRequest = z.infer<typeof CreateChildRequestSchema>;

export const UpdateChildRequestSchema = z
  .strictObject({
    firstName: ChildNameInputSchema.optional(),
    ageYears: AgeYearsSchema.optional(),
    gender: ChildGenderSchema.nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one child field must be updated",
  });
export type UpdateChildRequest = z.infer<typeof UpdateChildRequestSchema>;

export const ChildrenListResponseSchema = z.strictObject({
  items: z.array(ChildSummarySchema),
});
export type ChildrenListResponse = z.infer<typeof ChildrenListResponseSchema>;

export const ChildIdParamsSchema = z.strictObject({
  childId: z.string().uuid(),
});
export const EmptyQuerySchema = z.strictObject({});
export const DeleteChildResponseSchema = z.strictObject({
  ok: z.literal(true),
});
export const ParentGateTokenHeaderSchema = z.strictObject({
  "x-gate-token": z.string().min(1),
});
