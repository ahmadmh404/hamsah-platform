import React from "react";
import { StyleSheet, View } from "react-native";
import { homeStrings } from "../../data/mockData";
import { spacing } from "../../theme/theme";
import type { ChildSummary } from "../../types/domain";
import type { HomeViewModel } from "../../utils/homeViewModel";
import { ActiveSituationCard } from "../molecules/ActiveSituationCard";
import { CheckInReminderCard } from "../molecules/CheckInReminderCard";
import { EarlierSituationsList } from "../molecules/EarlierSituationsList";
import { StateMessageCard } from "../molecules/StateMessageCard";
import { HomeSkeleton } from "./HomeSkeleton";

export interface HomeContentProps {
  readonly model: HomeViewModel;
  readonly onOpenSituation: (conversationId: string) => void;
  readonly onStartIntake: () => void;
  readonly onOpenCheckIn: (conversationId: string) => void;
  readonly onSnoozeCheckIn: (conversationId: string) => void;
  readonly onOpenLibrary: (child: ChildSummary) => void;
  readonly onAddChild: () => void;
  readonly onRetry: () => void;
}

/** Picks the body for the current Home state. All variants of the Stitch design live here. */
export const HomeContent: React.FC<HomeContentProps> = ({
  model,
  onOpenSituation,
  onStartIntake,
  onOpenCheckIn,
  onSnoozeCheckIn,
  onOpenLibrary,
  onAddChild,
  onRetry,
}) => {
  const name = model.selectedChild?.firstName ?? "";

  if (model.viewState === "loading")
    return <HomeSkeleton testID="home-skeleton" />;

  if (model.viewState === "error") {
    return (
      <StateMessageCard
        testID="home-error"
        icon="info-outline"
        isAlert
        title={homeStrings.errorTitle}
        body={homeStrings.errorBody}
        actionLabel={homeStrings.retry}
        actionVariant="secondary"
        onAction={onRetry}
      />
    );
  }

  if (model.viewState === "first_run") {
    return (
      <StateMessageCard
        testID="home-first-run"
        title={homeStrings.firstRunTitle}
        body={homeStrings.firstRunBody}
        actionLabel={homeStrings.addFirstChild}
        onAction={onAddChild}
      />
    );
  }

  return (
    <View style={styles.stack}>
      {model.showStartCard ? (
        <StateMessageCard
          testID="home-empty"
          title={homeStrings.emptyTitle}
          body={homeStrings.emptyBody(name)}
          actionLabel={homeStrings.startSituation}
          onAction={onStartIntake}
        />
      ) : null}
      {model.active ? (
        <ActiveSituationCard
          situation={model.active}
          onOpen={onOpenSituation}
        />
      ) : null}
      {model.checkIn ? (
        <CheckInReminderCard
          reminder={model.checkIn}
          onStart={onOpenCheckIn}
          onSnooze={onSnoozeCheckIn}
        />
      ) : null}
      {model.recent.length > 0 && model.selectedChild ? (
        <EarlierSituationsList
          situations={model.recent}
          childFirstName={name}
          onOpenSituation={onOpenSituation}
          onOpenLibrary={() =>
            model.selectedChild && onOpenLibrary(model.selectedChild)
          }
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  stack: { gap: spacing.lg },
});

export default HomeContent;
