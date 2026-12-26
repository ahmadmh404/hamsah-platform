import type {
  ChildResponse,
  CreateChildRequest,
  UpdateChildRequest,
} from "@hamsa/contracts";
import { childEditorCopy, NAME_LIMIT } from "../data/copy";
import type { ChildFormErrors, ChildFormValues } from "../types";

export const emptyChildForm: ChildFormValues = {
  firstName: "",
  ageYears: null,
  gender: null,
};

export function formFromChild(child: ChildResponse): ChildFormValues {
  return {
    firstName: child.firstName ?? "",
    ageYears: child.ageYears,
    gender: child.gender,
  };
}

/** Trims, collapses runs of whitespace and cuts to the 20 character limit. */
export function normalizeName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, NAME_LIMIT);
}

export function validateChildForm(values: ChildFormValues): ChildFormErrors {
  return {
    ...(normalizeName(values.firstName).length === 0
      ? { firstName: childEditorCopy.nameRequired }
      : {}),
    ...(values.ageYears === null
      ? { ageYears: childEditorCopy.ageRequired }
      : {}),
    ...(values.gender === null
      ? { gender: childEditorCopy.genderRequired }
      : {}),
  };
}

export function isValidChildForm(errors: ChildFormErrors): boolean {
  return Object.keys(errors).length === 0;
}

/** Null while the form is incomplete. */
export function toCreateInput(
  values: ChildFormValues,
): CreateChildRequest | null {
  if (!isValidChildForm(validateChildForm(values))) return null;
  if (values.ageYears === null || values.gender === null) return null;
  return {
    firstName: normalizeName(values.firstName),
    ageYears: values.ageYears,
    gender: values.gender,
  };
}

export function isDirty(
  current: ChildFormValues,
  initial: ChildFormValues,
): boolean {
  return (
    normalizeName(current.firstName) !== normalizeName(initial.firstName) ||
    current.ageYears !== initial.ageYears ||
    current.gender !== initial.gender
  );
}

/** Sends only the fields that differ from the loaded child. */
export function buildChildPatch(
  current: ChildFormValues,
  initial: ChildFormValues,
): UpdateChildRequest | null {
  const patch: {
    firstName?: string;
    ageYears?: CreateChildRequest["ageYears"];
    gender?: CreateChildRequest["gender"];
  } = {};
  if (normalizeName(current.firstName) !== normalizeName(initial.firstName))
    patch.firstName = normalizeName(current.firstName);
  if (current.ageYears !== initial.ageYears && current.ageYears !== null)
    patch.ageYears = current.ageYears;
  if (current.gender !== initial.gender && current.gender !== null)
    patch.gender = current.gender;
  return Object.keys(patch).length > 0 ? patch : null;
}
