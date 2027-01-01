import type { ChildSummary } from "@hamsa/contracts";
import { Screen } from "@/components/ui";
import { StyleSheet } from "react-native";
import { intakeCopy } from "../data/copy";
import type { IntakeGateway } from "../types";
import { useIntakeLoader } from "../hooks/use-intake-loader";
import {
  IntakeLoadingView,
  StateMessageCard,
} from "../components/organisms/IntakeSkeletons";
import { IntakeEditor } from "./IntakeEditor";

export interface IntakeScreenProps {
  /** The selected child from the children cache, or null when missing. */
  readonly child: ChildSummary | null;
  readonly gateway: IntakeGateway;
  readonly fresh?: boolean;
  readonly onExit: () => void;
  readonly onSubmitted: (result: { readonly conversationId: string }) => void;
  readonly onReturnHome: () => void;
}

/** Entry: child not found, then draft load states, then the editor. */
export function IntakeScreen({
  child,
  gateway,
  fresh,
  onExit,
  onSubmitted,
  onReturnHome,
}: IntakeScreenProps) {
  if (!child) {
    return (
      <Screen
        testID="intake-child-not-found"
        contentContainerStyle={styles.center}
      >
        <StateMessageCard
          testID="child-not-found-card"
          isAlert
          title={intakeCopy.childNotFoundTitle}
          body={intakeCopy.childNotFoundBody}
          actionLabel={intakeCopy.returnHome}
          onAction={onReturnHome}
        />
      </Screen>
    );
  }
  return (
    <IntakeWizard
      child={child}
      gateway={gateway}
      fresh={fresh}
      onExit={onExit}
      onSubmitted={onSubmitted}
    />
  );
}

function IntakeWizard({
  child,
  gateway,
  fresh,
  onExit,
  onSubmitted,
}: {
  readonly child: ChildSummary;
  readonly gateway: IntakeGateway;
  readonly fresh?: boolean;
  readonly onExit: () => void;
  readonly onSubmitted: (result: { readonly conversationId: string }) => void;
}) {
  const loader = useIntakeLoader({ child, gateway, fresh });

  if (loader.phase.kind === "loading") {
    return (
      <Screen
        testID="intake-loading"
        scroll={false}
        contentContainerStyle={styles.loading}
      >
        <IntakeLoadingView />
      </Screen>
    );
  }
  if (loader.phase.kind === "load_error") {
    return (
      <Screen testID="intake-load-error" contentContainerStyle={styles.center}>
        <StateMessageCard
          testID="load-error-card"
          isAlert
          title={intakeCopy.loadDraftErrorTitle}
          body={intakeCopy.loadDraftErrorBody}
          actionLabel={intakeCopy.retry}
          onAction={loader.retry}
          secondaryLabel={intakeCopy.startFresh}
          onSecondary={loader.startFresh}
        />
      </Screen>
    );
  }
  return (
    <IntakeEditor
      child={child}
      initialSaved={loader.phase.saved}
      gateway={gateway}
      onExit={onExit}
      onSubmitted={onSubmitted}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center" },
  loading: { flex: 1, gap: 0, paddingBottom: 0 },
});
