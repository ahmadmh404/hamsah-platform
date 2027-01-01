import { ScrollView, StyleSheet, View } from "react-native";
import { spacing } from "@/design/tokens";
import type { HomeLoadState, HomeVisibleContent } from "../../types";
import { displayChildName, emptyBody, homeCopy } from "../../data/copy";
import { ChildSwitcher } from "../molecules/ChildSwitcher";
import { CheckInCard } from "../molecules/CheckInCard";
import { DraftResumeCard } from "../molecules/DraftResumeCard";
import { HomeStateCard } from "../molecules/HomeStateCard";
import { RecentSituationList } from "../molecules/RecentSituationList";
import { SituationCard } from "../molecules/SituationCard";
import { HomeSkeleton } from "./HomeSkeleton";

export interface HomeContentProps {
  readonly state: HomeLoadState;
  readonly hasDraft?: boolean;
  readonly onSelectChild: (childId: string) => void;
  readonly onSnoozeCheckIn: (conversationId: string) => void;
  readonly onRetryChildren: () => void;
  readonly onRetryHome: () => void;
  readonly onAddChild?: () => void;
  readonly onStartIntake?: () => void;
  readonly onResumeDraft?: () => void;
  readonly onOpenSituation?: (conversationId: string) => void;
}

/** Picks the body for the current Home state. */
export function HomeContent(props: HomeContentProps) {
  const { state } = props;

  if (state.type === "loading") return <HomeSkeleton />;

  if (state.type === "children_error")
    return (
      <HomeStateCard
        title={homeCopy.errorTitle}
        body={homeCopy.errorBody}
        isAlert
        action={homeCopy.retry}
        onAction={props.onRetryChildren}
        testID="home-error"
      />
    );

  if (state.type === "first_run")
    return (
      <HomeStateCard
        title={homeCopy.firstRunTitle}
        body={homeCopy.firstRunBody}
        action={props.onAddChild ? homeCopy.addFirstChild : undefined}
        onAction={props.onAddChild}
        testID="home-first-run"
      />
    );

  return (
    <View style={styles.container}>
      <ChildSwitcher
        children={state.children}
        selectedChildId={state.selectedChild.childId}
        onSelectChild={props.onSelectChild}
        onAddChild={props.onAddChild}
      />
      {state.type === "loading_home" ? (
        <HomeSkeleton showChips={false} />
      ) : state.type === "home_error" ? (
        <HomeStateCard
          title={homeCopy.errorTitle}
          body={homeCopy.errorBody}
          isAlert
          action={homeCopy.retry}
          onAction={props.onRetryHome}
          testID="home-error"
        />
      ) : (
        <ReadyHome
          visibleHome={state.visibleHome}
          childName={displayChildName(state.selectedChild.firstName)}
          onSnoozeCheckIn={props.onSnoozeCheckIn}
          onStartIntake={props.onStartIntake}
          onResumeDraft={props.onResumeDraft}
          onOpenSituation={props.onOpenSituation}
        />
      )}
    </View>
  );
}

function ReadyHome({
  visibleHome,
  childName,
  onSnoozeCheckIn,
  onStartIntake,
  onResumeDraft,
  onOpenSituation,
}: {
  readonly visibleHome: HomeVisibleContent;
  readonly childName: string;
  readonly onSnoozeCheckIn: (conversationId: string) => void;
  readonly onStartIntake?: () => void;
  readonly onResumeDraft?: () => void;
  readonly onOpenSituation?: (conversationId: string) => void;
}) {
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {visibleHome.hasDraft ? (
        <DraftResumeCard onResume={onResumeDraft} />
      ) : null}
      {visibleHome.isEmpty ? (
        <HomeStateCard
          title={homeCopy.emptyTitle}
          body={emptyBody(childName)}
          action={onStartIntake ? homeCopy.newSituation : undefined}
          onAction={onStartIntake}
          testID="home-empty"
        />
      ) : null}
      {visibleHome.activeSituation ? (
        <SituationCard
          situation={visibleHome.activeSituation}
          onOpen={onOpenSituation}
        />
      ) : null}
      {visibleHome.checkIn ? (
        <CheckInCard
          reminder={visibleHome.checkIn}
          onSnooze={onSnoozeCheckIn}
        />
      ) : null}
      <RecentSituationList
        items={visibleHome.recent}
        onOpen={onOpenSituation}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 0, gap: spacing.sm },
  scroll: { flex: 1 },
  content: { gap: spacing.md, paddingBottom: spacing.xl },
});
