import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BottomActionBar } from "../components/molecules/BottomActionBar";
import { ChildSwitcher } from "../components/molecules/ChildSwitcher";
import { HomeContent } from "../components/organisms/HomeContent";
import { HomeHeader } from "../components/organisms/HomeHeader";
import { useHomeScreen } from "../hooks/useHomeScreen";
import { useTheme } from "../hooks/useTheme";
import { layout, spacing } from "../theme/theme";
import type { ChildSummary } from "../types/domain";
import type { HomeLoader } from "../types/home";

export interface HomeScreenProps {
  readonly loader: HomeLoader;
  readonly onOpenSituation: (conversationId: string) => void;
  readonly onStartIntake: (child: ChildSummary) => void;
  readonly onOpenCheckIn: (conversationId: string) => void;
  readonly onOpenLibrary: (child: ChildSummary) => void;
  readonly onOpenSettings: () => void;
  readonly onOpenHelp: () => void;
  /** Opens the child editor overlay (add mode). */
  readonly onAddChild: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  loader,
  onOpenSituation,
  onStartIntake,
  onOpenCheckIn,
  onOpenLibrary,
  onOpenSettings,
  onOpenHelp,
  onAddChild,
}) => {
  const { palette } = useTheme();
  const { model, selectChild, snoozeCheckIn, retry } = useHomeScreen(loader);
  const startIntake = (): void => {
    if (model.selectedChild) onStartIntake(model.selectedChild);
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      testID="home-screen"
    >
      <View style={styles.column}>
        <HomeHeader onOpenHelp={onOpenHelp} onOpenSettings={onOpenSettings} />
        {model.showChildSwitcher ? (
          <View style={styles.switcher}>
            <ChildSwitcher
              items={model.children}
              selectedChildId={model.selectedChild?.childId ?? null}
              canAddChild={model.canAddChild}
              onSelectChild={selectChild}
              onAddChild={onAddChild}
            />
          </View>
        ) : null}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <HomeContent
            model={model}
            onOpenSituation={onOpenSituation}
            onStartIntake={startIntake}
            onOpenCheckIn={onOpenCheckIn}
            onSnoozeCheckIn={snoozeCheckIn}
            onOpenLibrary={onOpenLibrary}
            onAddChild={onAddChild}
            onRetry={retry}
          />
        </ScrollView>
        {model.showBottomCta ? (
          <BottomActionBar
            disabled={model.bottomCtaDisabled}
            onPress={startIntake}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  column: {
    flex: 1,
    width: "100%",
    maxWidth: layout.maxContentWidth,
    alignSelf: "center",
    paddingHorizontal: spacing.gutter,
  },
  switcher: { paddingBottom: spacing.lg },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xl },
});

export default HomeScreen;
