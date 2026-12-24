import { ScrollView, StyleSheet } from "react-native";
import { spacing } from "@/design/tokens";
import type { HomeLoadState, HomeVisibleContent } from "../../types";
import { displayChildName, emptyBody, homeCopy } from "../../data/copy";
import { ChildSwitcher } from "../molecules/ChildSwitcher";
import { CheckInCard } from "../molecules/CheckInCard";
import { HomeStateCard } from "../molecules/HomeStateCard";
import { RecentSituationList } from "../molecules/RecentSituationList";
import { SituationCard } from "../molecules/SituationCard";
import { HomeSkeleton } from "./HomeSkeleton";

export interface HomeContentProps {
  readonly state: HomeLoadState;
  readonly onSelectChild: (childId: string) => void;
  readonly onSnoozeCheckIn: (conversationId: string) => void;
  readonly onRetryChildren: () => void;
  readonly onRetryHome: () => void;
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
        testID="home-first-run"
      />
    );

  return (
    <>
      <ChildSwitcher
        children={state.children}
        selectedChildId={state.selectedChild.childId}
        onSelectChild={props.onSelectChild}
      />
      {state.type === "loading_home" ? (
        <HomeSkeleton />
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
        />
      )}
    </>
  );
}

function ReadyHome({
  visibleHome,
  childName,
  onSnoozeCheckIn,
}: {
  readonly visibleHome: HomeVisibleContent;
  readonly childName: string;
  readonly onSnoozeCheckIn: (conversationId: string) => void;
}) {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {visibleHome.isEmpty ? (
        <HomeStateCard
          title={homeCopy.emptyTitle}
          body={emptyBody(childName)}
          testID="home-empty"
        />
      ) : null}
      {visibleHome.activeSituation ? (
        <SituationCard situation={visibleHome.activeSituation} />
      ) : null}
      {visibleHome.checkIn ? (
        <CheckInCard
          reminder={visibleHome.checkIn}
          onSnooze={onSnoozeCheckIn}
        />
      ) : null}
      <RecentSituationList items={visibleHome.recent} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.xl },
});
