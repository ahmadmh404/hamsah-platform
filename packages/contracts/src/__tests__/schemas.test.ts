import { ParentSchema, ChildSchema, CreateChildSchema } from "../index";

describe("ParentSchema", () => {
  it("validates a valid parent", () => {
    const parent = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      clerkUserId: "user_123",
      email: "test@example.com",
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    };
    expect(() => ParentSchema.parse(parent)).not.toThrow();
  });

  it("rejects invalid email", () => {
    const parent = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      clerkUserId: "user_123",
      email: "invalid-email",
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    };
    expect(() => ParentSchema.parse(parent)).toThrow();
  });
});

describe("ChildSchema", () => {
  it("validates a valid child", () => {
    const child = {
      id: "123e4567-e89b-12d3-a456-426614174000",
      parentId: "123e4567-e89b-12d3-a456-426614174000",
      name: "Layla",
      birthDate: "2020-01-01T00:00:00.000Z",
      avatarUrl: null,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    };
    expect(() => ChildSchema.parse(child)).not.toThrow();
  });
});

describe("CreateChildSchema", () => {
  it("validates valid create child input", () => {
    const input = {
      name: "Layla",
      birthDate: "2020-01-01T00:00:00.000Z",
    };
    expect(() => CreateChildSchema.parse(input)).not.toThrow();
  });

  it("allows optional name", () => {
    const input = {
      birthDate: "2020-01-01T00:00:00.000Z",
    };
    expect(() => CreateChildSchema.parse(input)).not.toThrow();
  });
});
