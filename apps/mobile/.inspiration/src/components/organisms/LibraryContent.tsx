import React from "react";
import { StyleSheet, View } from "react-native";
import { libraryStrings } from "../../data/mockData";
import { spacing } from "../../theme/theme";
import type { ChildSummary } from "../../types/domain";
import type { LibraryViewModel } from "../../utils/libraryViewModel";
import { LoadMoreButton } from "../molecules/LoadMoreButton";
import { SituationRow } from "../molecules/SituationRow";
import { StateMessageCard } from "../molecules/StateMessageCard";
import { LibrarySkeleton } from "./LibrarySkeleton";

export interface LibraryContentProps {
  readonly child: ChildSummary;
  readonly model: LibraryViewModel;
  readonly onOpenSituation: (conversationId: string) => void;
  readonly onStartIntake: () => void;
  readonly onLoadMore: () => void;
  readonly onRetry: () => void;
}

/** Body for the current Library state. The rows are a paged, text-only shelf (10 at a time). */
export const LibraryContent: React.FC<LibraryContentProps> = ({
  child,
  model,
  onOpenSituation,
  onStartIntake,
  onLoadMore,
  onRetry,
}) => {
  if (model.viewState === "loading")
    return <LibrarySkeleton testID="library-skeleton" />;

  if (model.viewState === "error") {
    return (
      <StateMessageCard
        testID="library-error"
        icon="info-outline"
        isAlert
        title={libraryStrings.errorTitle(child.firstName)}
        body={libraryStrings.errorBody}
        actionLabel={libraryStrings.retry}
        actionVariant="secondary"
        onAction={onRetry}
      />
    );
  }

  if (model.viewState === "empty") {
    return (
      <StateMessageCard
        testID="library-empty"
        title={libraryStrings.emptyTitle}
        body={libraryStrings.emptyBody(child.firstName)}
        actionLabel={libraryStrings.newSituation}
        onAction={onStartIntake}
      />
    );
  }

  return (
    <View style={styles.stack}>
      <View
        style={styles.list}
        accessibilityLabel={libraryStrings.listLabel}
        testID="situations-list"
      >
        {model.rows.map((row) => (
          <SituationRow
            key={row.conversationId}
            situation={row}
            onOpen={onOpenSituation}
          />
        ))}
      </View>
      {model.showLoadMore ? (
        <LoadMoreButton status={model.loadMoreStatus} onPress={onLoadMore} />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  list: { gap: spacing.sm },
});

export default LibraryContent;
