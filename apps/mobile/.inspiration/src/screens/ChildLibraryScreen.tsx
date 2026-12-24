import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BottomActionBar } from "../components/molecules/BottomActionBar";
import { LibraryHeader } from "../components/molecules/LibraryHeader";
import { LibraryContent } from "../components/organisms/LibraryContent";
import { useChildLibrary } from "../hooks/useChildLibrary";
import { useTheme } from "../hooks/useTheme";
import { layout, spacing } from "../theme/theme";
import type { ChildSummary } from "../types/domain";
import type { LibraryLoader } from "../types/library";

export interface ChildLibraryScreenProps {
  readonly child: ChildSummary;
  readonly loader: LibraryLoader;
  readonly onBack: () => void;
  readonly onEditChild: (child: ChildSummary) => void;
  readonly onOpenSituation: (conversationId: string) => void;
  readonly onStartIntake: (child: ChildSummary) => void;
}

export const ChildLibraryScreen: React.FC<ChildLibraryScreenProps> = ({
  child,
  loader,
  onBack,
  onEditChild,
  onOpenSituation,
  onStartIntake,
}) => {
  const { palette } = useTheme();
  const { model, loadMore, retry } = useChildLibrary(loader);
  const startIntake = (): void => onStartIntake(child);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      testID="child-library-screen"
    >
      <View style={styles.column}>
        <LibraryHeader
          child={child}
          onBack={onBack}
          onEditChild={() => onEditChild(child)}
        />
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <LibraryContent
            child={child}
            model={model}
            onOpenSituation={onOpenSituation}
            onStartIntake={startIntake}
            onLoadMore={loadMore}
            onRetry={retry}
          />
        </ScrollView>
        {model.canStartSituation ? (
          <BottomActionBar disabled={false} onPress={startIntake} />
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
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xl },
});

export default ChildLibraryScreen;
