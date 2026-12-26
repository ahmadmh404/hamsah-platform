import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { ChildSummary } from "../types/domain";

export type RootStackParamList = {
  Home: undefined;
  ChildLibrary: { readonly child: ChildSummary };
  GuidedIntake: {
    readonly child: ChildSummary;
    readonly resumeDraft?: boolean;
  };
  Situation: { readonly conversationId: string };
  KidPlayer: { readonly conversationId: string };
  CheckIn: { readonly conversationId: string };
  Settings: undefined;
  /** Null adds a child. */
  ChildEditor: { readonly childId: string | null };
  /** `child` is kept only so «عدّل إجاباتي» can reopen the intake; the screen never shows it. */
  Support: { readonly conversationId: string; readonly child: ChildSummary };
};

export type HomeRouteProps = NativeStackScreenProps<RootStackParamList, "Home">;
export type ChildLibraryRouteProps = NativeStackScreenProps<
  RootStackParamList,
  "ChildLibrary"
>;
export type GuidedIntakeRouteProps = NativeStackScreenProps<
  RootStackParamList,
  "GuidedIntake"
>;
export type SituationRouteProps = NativeStackScreenProps<
  RootStackParamList,
  "Situation"
>;
export type KidPlayerRouteProps = NativeStackScreenProps<
  RootStackParamList,
  "KidPlayer"
>;
export type CheckInRouteProps = NativeStackScreenProps<
  RootStackParamList,
  "CheckIn"
>;
export type SupportRouteProps = NativeStackScreenProps<
  RootStackParamList,
  "Support"
>;
export type SettingsRouteProps = NativeStackScreenProps<
  RootStackParamList,
  "Settings"
>;
export type ChildEditorRouteProps = NativeStackScreenProps<
  RootStackParamList,
  "ChildEditor"
>;
