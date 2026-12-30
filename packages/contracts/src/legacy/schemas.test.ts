import { ParentSchema, ContentEntrySchema, ChildSchema } from "./schemas";

const uuid = "123e4567-e89b-42d3-a456-426614174000";

describe("legacy domain schemas", () => {
  it("validates a valid parent and rejects an invalid email", () => {
    const parent = {
      id: uuid,
      clerkUserId: "user_123",
      email: null,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    };
    expect(ParentSchema.safeParse(parent).success).toBe(true);
    expect(
      ParentSchema.safeParse({ ...parent, email: "invalid-email" }).success,
    ).toBe(false);
  });

  it("rejects bad ids in the legacy child schema", () => {
    expect(
      ChildSchema.safeParse({
        id: "not-a-uuid",
        parentId: uuid,
        name: "ليلى",
        birthDate: "2022-01-01T00:00:00.000Z",
        avatarUrl: null,
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
      }).success,
    ).toBe(false);
  });

  it("validates a content entry with a valid url", () => {
    expect(
      ContentEntrySchema.safeParse({
        id: uuid,
        slug: "refuse_to_stop",
        title: "رفض إنهاء النشاط",
        ageMinMonths: 36,
        ageMaxMonths: 60,
        situationType: "transition",
        videoUrl: "https://example.com/video.mp4",
        videoDurationSeconds: 180,
        isReleased: true,
        guidanceSnapshotId: uuid,
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
      }).success,
    ).toBe(true);
    expect(
      ContentEntrySchema.safeParse({
        id: uuid,
        slug: "x",
        title: "x",
        ageMinMonths: 36,
        ageMaxMonths: 60,
        situationType: "transition",
        videoUrl: "not-a-url",
        videoDurationSeconds: 180,
        isReleased: true,
        guidanceSnapshotId: null,
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
      }).success,
    ).toBe(false);
  });
});
