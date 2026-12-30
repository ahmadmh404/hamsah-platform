import { useEffect, useMemo } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";
import type { ChildSummary } from "@hamsa/contracts";
import { Screen } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { displayChildName, intakeCopy } from "../data/copy";
import { INTAKE_TOTAL_STEPS } from "../lib/intake-rules";
import type { IntakeGateway } from "../types";
import { useIntake } from "../hooks/use-intake";
import { IntakeIcon, IntakeIconButton } from "../components/atoms/IntakeAtoms";
import { IntakeBottomBar } from "../components/molecules/IntakeBottomBar";
import { IntakeHeader } from "../components/molecules/IntakeHeader";
import { IntakeInterstitial } from "../components/organisms/IntakeInterstitial";
import {
  IntakeStepBody,
  type IntakeStepActions,
} from "../components/organisms/IntakeStepBody";
import { LeaveIntakeDialog } from "../components/organisms/LeaveIntakeDialog";

/** The five step wizard, composed from the hook and the intake components. */
export function IntakeEditor({
  child,
  initialSaved,
  gateway,
  onExit,
  onSubmitted,
}: {
  readonly child: ChildSummary;
  readonly initialSaved: Parameters<typeof useIntake>[0]["initialSaved"];
  readonly gateway: IntakeGateway;
  readonly onExit: () => void;
  readonly onSubmitted: (result: { readonly conversationId: string }) => void;
}) {
  const { colors } = useHamsahTheme();
  const intake = useIntake({
    child,
    initialSaved,
    gateway,
    onExit,
    onSubmitted,
  });
  const { draft, displayStep, flow, back } = intake;
  const childName = displayChildName(child.firstName);

  useEffect(() => {
    if (Platform.OS !== "android") return undefined;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        back();
        return true;
      },
    );
    return () => subscription.remove();
  }, [back]);

  const actions = useMemo<IntakeStepActions>(
    () => ({
      onSelectContext: intake.selectContext,
      onSelectBehavior: intake.selectBehavior,
      onToggleReaction: intake.toggleReaction,
      onToggleSafety: intake.toggleSafety,
      onChangeAge: intake.setAge,
      onToggleNote: intake.toggleNote,
      onChangeNote: intake.setNote,
    }),
    [
      intake.selectContext,
      intake.selectBehavior,
      intake.toggleReaction,
      intake.toggleSafety,
      intake.setAge,
      intake.toggleNote,
      intake.setNote,
    ],
  );

  const failed = flow.kind === "save_error" || flow.kind === "submit_error";
  const isReview = displayStep === INTAKE_TOTAL_STEPS;
  const primaryLabel = failed
    ? intakeCopy.retry
    : isReview
      ? intakeCopy.submit
      : intakeCopy.next;

  return (
    <Screen
      testID="guided-intake-screen"
      scroll={false}
      contentContainerStyle={styles.column}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {flow.kind === "submitting" ? (
          <IntakeInterstitial childName={childName} />
        ) : (
          <>
            <IntakeHeader
              step={displayStep}
              total={INTAKE_TOTAL_STEPS}
              backIcon={
                <IntakeIconButton
                  onPress={intake.back}
                  accessibilityLabel={intakeCopy.back}
                  testID="intake-back-icon"
                >
                  <IntakeIcon
                    name="chevron-left"
                    size={24}
                    color={colors.foreground}
                  />
                </IntakeIconButton>
              }
            />
            <ScrollView
              style={styles.flex}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <IntakeStepBody
                childName={childName}
                draft={draft}
                displayStep={displayStep}
                flow={flow}
                validationError={intake.validationError}
                noteOpen={intake.noteOpen}
                actions={actions}
                onRetry={intake.retry}
              />
            </ScrollView>
            <IntakeBottomBar
              primaryLabel={primaryLabel}
              primaryDisabled={flow.kind === "saving"}
              onPrimary={failed ? intake.retry : intake.next}
              onBack={intake.back}
            />
          </>
        )}
      </KeyboardAvoidingView>
      <LeaveIntakeDialog
        visible={intake.leaveDialogOpen}
        mode={intake.leaveMode}
        onSave={intake.leaveSave}
        onDiscard={intake.leaveDiscard}
        onKeepEditing={intake.leaveKeepEditing}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  column: { flex: 1, gap: 0 },
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xl },
});
