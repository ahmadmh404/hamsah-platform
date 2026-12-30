import { z } from "zod";
import { PaginatedResponseSchema, PaginationParamsSchema } from "./schemas";

describe("pagination contracts", () => {
  it("applies defaults and coerces string numbers", () => {
    expect(PaginationParamsSchema.parse({})).toEqual({ limit: 20, offset: 0 });
    expect(PaginationParamsSchema.parse({ limit: "5", offset: "2" })).toEqual({
      limit: 5,
      offset: 2,
    });
  });

  it("rejects out of range limits and negative offsets", () => {
    expect(PaginationParamsSchema.safeParse({ limit: 0 }).success).toBe(false);
    expect(PaginationParamsSchema.safeParse({ limit: 101 }).success).toBe(
      false,
    );
    expect(PaginationParamsSchema.safeParse({ offset: -1 }).success).toBe(
      false,
    );
  });

  it("builds a paginated response schema around an item schema", () => {
    const Item = z.object({ id: z.string().uuid() });
    const schema = PaginatedResponseSchema(Item);
    const id = "123e4567-e89b-42d3-a456-426614174000";
    expect(
      schema.safeParse({ items: [{ id }], total: 1, limit: 20, offset: 0 })
        .success,
    ).toBe(true);
    expect(
      schema.safeParse({
        items: [{ id: "nope" }],
        total: 1,
        limit: 20,
        offset: 0,
      }).success,
    ).toBe(false);
  });
});
