import React, { useEffect } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { IntakeBottomBar } from "../components/molecules/IntakeBottomBar";
import { IntakeHeader } from "../components/molecules/IntakeHeader";
import { IntakeInterstitial } from "../components/organisms/IntakeInterstitial";
import { IntakePrepareError } from "../components/organisms/IntakePrepareError";
import { IntakeStepBody } from "../components/organisms/IntakeStepBody";
import { intakeStrings } from "../data/mockData";
import { useGuidedIntake } from "../hooks/useGuidedIntake";
import { useTheme } from "../hooks/useTheme";
import { layout, spacing } from "../theme/theme";
import type { ChildSummary } from "../types/domain";
import {
  INTAKE_TOTAL_STEPS,
  type IntakeDraft,
  type IntakeDraftSaver,
  type IntakeSubmitResult,
  type IntakeSubmitter,
} from "../types/intake";

export interface GuidedIntakeScreenProps {
  readonly child: ChildSummary;
  readonly saveDraft: IntakeDraftSaver;
  readonly submit: IntakeSubmitter;
  /** Resume an unfinished draft. The wizard opens at the first incomplete step. */
  readonly initialDraft?: Partial<IntakeDraft>;
  readonly onExit: () => void;
  readonly onSubmitted: (result: IntakeSubmitResult) => void;
}

export const GuidedIntakeScreen: React.FC<GuidedIntakeScreenProps> = ({
  child,
  saveDraft,
  submit,
  initialDraft,
  onExit,
  onSubmitted,
}) => {
  const { palette } = useTheme();
  const intake = useGuidedIntake({
    child,
    saveDraft,
    submit,
    initialDraft,
    onSubmitted,
    onExit,
  });
  const { flow, displayStep } = intake;

  // Android back moves one step back instead of leaving the wizard; it does nothing while submitting.
  const { back } = intake;
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        back();
        return true;
      },
    );
    return () => subscription.remove();
  }, [back]);

  const failed = flow.kind === "save_error" || flow.kind === "submit_error";
  const isReview = displayStep === INTAKE_TOTAL_STEPS;
  const primaryLabel = failed
    ? intakeStrings.retry
    : isReview
      ? intakeStrings.submit
      : intakeStrings.next;

  let content: React.ReactNode;
  if (flow.kind === "submitting") {
    content = <IntakeInterstitial childName={child.firstName} />;
  } else if (flow.kind === "prepare_error") {
    content = (
      <IntakePrepareError
        onRetry={intake.retry}
        onBackToReview={intake.backToReview}
      />
    );
  } else {
    content = (
      <>
        <IntakeHeader
          step={displayStep}
          total={INTAKE_TOTAL_STEPS}
          onBack={intake.back}
        />
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <IntakeStepBody child={child} intake={intake} />
        </ScrollView>
        <IntakeBottomBar
          primaryLabel={primaryLabel}
          primaryDisabled={flow.kind === "saving"}
          onPrimary={failed ? intake.retry : intake.next}
          onBack={intake.back}
        />
      </>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      testID="guided-intake-screen"
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.column}>{content}</View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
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

export default GuidedIntakeScreen;
