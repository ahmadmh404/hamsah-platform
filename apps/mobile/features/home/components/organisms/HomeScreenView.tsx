import { StyleSheet, View } from "react-native";
import { Screen } from "@/components/ui";
import { spacing } from "@/design/tokens";
import type { HomeLoadState } from "../../types";
import { HomeContent } from "./HomeContent";
import { HomeHeader } from "./HomeHeader";
import { BottomActionBar } from "../molecules/BottomActionBar";

export interface HomeScreenViewProps {
  readonly state: HomeLoadState;
  readonly onSelectChild: (childId: string) => void;
  readonly onSnoozeCheckIn: (conversationId: string) => void;
  readonly onRetryChildren: () => void;
  readonly onRetryHome: () => void;
  readonly onAddChild?: () => void;
  readonly onOpenSettings?: () => void;
  readonly onOpenHelp?: () => void;
  readonly onStartIntake?: () => void;
  readonly hasDraft?: boolean;
  readonly onResumeDraft?: () => void;
  readonly onOpenSituation?: (conversationId: string) => void;
}

/** Screen frame: header plus the state-specific Home body. */
export function HomeScreenView({
  state,
  onSelectChild,
  onSnoozeCheckIn,
  onRetryChildren,
  onRetryHome,
  onAddChild,
  onOpenSettings,
  onOpenHelp,
  onStartIntake,
  hasDraft,
  onResumeDraft,
  onOpenSituation,
}: HomeScreenViewProps) {
  const showBottomBar =
    state.type === "ready" ||
    state.type === "loading_home" ||
    state.type === "home_error";

  return (
    <Screen
      testID="parent-home"
      scroll={false}
      contentContainerStyle={styles.screen}
    >
      <HomeHeader onOpenSettings={onOpenSettings} onOpenHelp={onOpenHelp} />
      <View style={styles.body}>
        <HomeContent
          state={state}
          onSelectChild={onSelectChild}
          onSnoozeCheckIn={onSnoozeCheckIn}
          onRetryChildren={onRetryChildren}
          onRetryHome={onRetryHome}
          onAddChild={onAddChild}
          onStartIntake={onStartIntake}
          hasDraft={hasDraft}
          onResumeDraft={onResumeDraft}
          onOpenSituation={onOpenSituation}
        />
      </View>
      {showBottomBar ? <BottomActionBar onPress={onStartIntake} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { gap: spacing.sm, paddingBottom: 0 },
  body: { flex: 1, minHeight: 0, gap: spacing.sm },
});
