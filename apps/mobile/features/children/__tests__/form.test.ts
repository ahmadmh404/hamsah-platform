import {
  buildChildPatch,
  emptyChildForm,
  formFromChild,
  isDirty,
  normalizeName,
  toCreateInput,
  validateChildForm,
} from "../lib/form";

const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
  gender: "girl" as const,
};

describe("child form logic", () => {
  it("trims, collapses whitespace, and caps the name at 20 characters", () => {
    expect(normalizeName("  عبد   الرحمن  ")).toBe("عبد الرحمن");
    expect(normalizeName("a".repeat(30))).toHaveLength(20);
  });

  it("requires a name, age, and gender", () => {
    expect(validateChildForm(emptyChildForm)).toEqual({
      firstName: "اكتب الاسم الأول",
      ageYears: "اختر العمر",
      gender: "اختر الجنس",
    });
    expect(
      validateChildForm({ firstName: "ليلى", ageYears: 4, gender: "girl" }),
    ).toEqual({});
  });

  it("builds a create input only when valid and prefills from the child", () => {
    expect(toCreateInput(emptyChildForm)).toBeNull();
    expect(
      toCreateInput({ firstName: "  ليلى ", ageYears: 4, gender: "girl" }),
    ).toEqual({ firstName: "ليلى", ageYears: 4, gender: "girl" });
    expect(formFromChild(child)).toEqual({
      firstName: "ليلى",
      ageYears: 4,
      gender: "girl",
    });
  });

  it("detects dirty changes ignoring name whitespace", () => {
    const initial = formFromChild(child);
    expect(isDirty({ ...initial, firstName: "  ليلى " }, initial)).toBe(false);
    expect(isDirty({ ...initial, firstName: "آدم" }, initial)).toBe(true);
    expect(isDirty({ ...initial, ageYears: 5 }, initial)).toBe(true);
  });

  it("builds a patch with only the changed fields", () => {
    const initial = formFromChild(child);
    expect(buildChildPatch(initial, initial)).toBeNull();
    expect(buildChildPatch({ ...initial, ageYears: 5 }, initial)).toEqual({
      ageYears: 5,
    });
    expect(
      buildChildPatch({ ...initial, firstName: "آدم", gender: "boy" }, initial),
    ).toEqual({ firstName: "آدم", gender: "boy" });
  });
});
