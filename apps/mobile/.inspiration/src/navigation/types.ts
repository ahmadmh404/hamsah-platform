import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { ChildSummary } from "../types/domain";

export type RootStackParamList = {
  Home: undefined;
  ChildLibrary: { readonly child: ChildSummary };
  GuidedIntake: { readonly child: ChildSummary };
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
