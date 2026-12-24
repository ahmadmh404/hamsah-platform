import {
  ChildResponseSchema,
  ChildSummarySchema,
  CreateChildRequestSchema,
  UpdateChildRequestSchema,
} from "./schemas";

const childSummary = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: null,
  ageYears: 4,
};

describe("children contracts", () => {
  it("accepts only documented child summary and response fields", () => {
    expect(ChildSummarySchema.safeParse(childSummary).success).toBe(true);
    expect(
      ChildResponseSchema.safeParse({ ...childSummary, gender: null }).success,
    ).toBe(true);
    expect(
      ChildSummarySchema.safeParse({ ...childSummary, parentId: "private" })
        .success,
    ).toBe(false);
  });

  it("trims optional names and enforces age and name bounds", () => {
    expect(
      CreateChildRequestSchema.parse({ ageYears: 3, firstName: "  ليلى  " })
        .firstName,
    ).toBe("ليلى");
    expect(CreateChildRequestSchema.safeParse({ ageYears: 6 }).success).toBe(
      false,
    );
    expect(
      CreateChildRequestSchema.safeParse({ ageYears: 4, firstName: "   " })
        .success,
    ).toBe(false);
  });

  it("requires a non-empty strict update payload", () => {
    expect(UpdateChildRequestSchema.safeParse({}).success).toBe(false);
    expect(
      UpdateChildRequestSchema.safeParse({ ageYears: 5, parentId: "private" })
        .success,
    ).toBe(false);
  });
});
