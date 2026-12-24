import { Screen } from "@/components/ui";
import type { HomeLoadState } from "../../types";
import { HomeContent } from "./HomeContent";
import { HomeHeader } from "./HomeHeader";

export interface HomeScreenViewProps {
  readonly state: HomeLoadState;
  readonly onSelectChild: (childId: string) => void;
  readonly onSnoozeCheckIn: (conversationId: string) => void;
  readonly onRetryChildren: () => void;
  readonly onRetryHome: () => void;
}

/** Screen frame: header plus the state-specific Home body. */
export function HomeScreenView({
  state,
  onSelectChild,
  onSnoozeCheckIn,
  onRetryChildren,
  onRetryHome,
}: HomeScreenViewProps) {
  return (
    <Screen testID="parent-home" scroll={false}>
      <HomeHeader />
      <HomeContent
        state={state}
        onSelectChild={onSelectChild}
        onSnoozeCheckIn={onSnoozeCheckIn}
        onRetryChildren={onRetryChildren}
        onRetryHome={onRetryHome}
      />
    </Screen>
  );
}
