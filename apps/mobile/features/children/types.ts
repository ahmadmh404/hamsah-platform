import type { ChildResponse } from "@hamsa/contracts";

export type AgeYears = ChildResponse["ageYears"];
export type ChildGender = NonNullable<ChildResponse["gender"]>;

export interface ChildFormValues {
  readonly firstName: string;
  readonly ageYears: AgeYears | null;
  readonly gender: ChildGender | null;
}

export interface ChildFormErrors {
  readonly firstName?: string;
  readonly ageYears?: string;
  readonly gender?: string;
}

export type ChildEditorPhase = "loading" | "ready" | "failed" | "missing";
export type ChildEditorCloseReason = "saved" | "deleted" | "dismissed";
export type SaveStatus = "idle" | "saving" | "failed";
export type SaveFailure = "network" | "limit_reached" | null;
export type DeleteStatus = "idle" | "deleting" | "failed";
