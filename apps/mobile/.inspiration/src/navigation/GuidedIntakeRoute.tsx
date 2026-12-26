import React, { useMemo, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { intakeScenarioLabels } from "../data/mockData";
import { createMockIntake } from "../data/mockIntake";
import { ScenarioSwitcher } from "../dev/ScenarioSwitcher";
import { GuidedIntakeScreen } from "../screens/GuidedIntakeScreen";
import type { IntakeScenarioKey, IntakeSubmitResult } from "../types/intake";
import type { GuidedIntakeRouteProps } from "./types";

const OPTIONS = (Object.keys(intakeScenarioLabels) as IntakeScenarioKey[]).map(
  (key) => ({
    key,
    label: intakeScenarioLabels[key],
  }),
);

export interface GuidedIntakeRouteComponentProps extends GuidedIntakeRouteProps {}

export const GuidedIntakeRoute: React.FC<GuidedIntakeRouteComponentProps> = ({
  navigation,
  route,
}) => {
  const [scenario, setScenario] = useState<IntakeScenarioKey>(
    route.params.resumeDraft ? "resume_draft" : "default",
  );
  const mock = useMemo(() => createMockIntake(scenario), [scenario]);
  const onSubmitted = (result: IntakeSubmitResult): void => {
    // The intake is finished: replace it so back never returns to a submitted wizard.
    if (result.outcome === "resolved")
      navigation.replace("Situation", {
        conversationId: result.conversationId,
      });
    else
      navigation.replace("Support", {
        conversationId: result.conversationId,
        child: route.params.child,
      });
  };
  return (
    <View style={styles.root}>
      {__DEV__ ? (
        <ScenarioSwitcher
          options={OPTIONS}
          selected={scenario}
          onSelect={(k) => setScenario(k as IntakeScenarioKey)}
        />
      ) : null}
      <GuidedIntakeScreen
        key={scenario}
        child={route.params.child}
        saveDraft={mock.saveDraft}
        submit={mock.submit}
        initialDraft={mock.initialDraft}
        onExit={() => navigation.goBack()}
        onSubmitted={onSubmitted}
      />
    </View>
  );
};

const styles = StyleSheet.create({ root: { flex: 1 } });

export default GuidedIntakeRoute;
