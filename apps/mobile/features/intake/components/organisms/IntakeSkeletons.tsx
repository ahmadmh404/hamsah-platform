import { StyleSheet, View } from "react-native";
import { Button, Card, SkeletonBlock, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { intakeCopy } from "../../data/copy";
import { IntakeIcon } from "../atoms/IntakeAtoms";

/** One calm sentence, one primary action. Used for error, missing and placeholder states. */
export function StateMessageCard({
  title,
  body,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  isAlert = false,
  testID,
}: {
  readonly title: string;
  readonly body: string;
  readonly actionLabel: string;
  readonly onAction: () => void;
  readonly secondaryLabel?: string;
  readonly onSecondary?: () => void;
  readonly isAlert?: boolean;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <Card accessibilityRole={isAlert ? "alert" : undefined} testID={testID}>
      <View style={styles.header}>
        <View style={[styles.icon, { backgroundColor: colors.muted }]}>
          <IntakeIcon
            name="info-outline"
            size={24}
            color={colors.mutedForeground}
          />
        </View>
        <View style={styles.texts}>
          <Text variant="heading" accessibilityRole="header">
            {title}
          </Text>
          <Text color={colors.mutedForeground}>{body}</Text>
        </View>
      </View>
      <Button
        label={actionLabel}
        variant="secondary"
        onPress={onAction}
        testID={testID ? `${testID}-action` : undefined}
      />
      {secondaryLabel && onSecondary ? (
        <Button
          label={secondaryLabel}
          variant="quiet"
          onPress={onSecondary}
          testID={testID ? `${testID}-secondary` : undefined}
        />
      ) : null}
    </Card>
  );
}

/** Calming loading message card, no actions. */
export function IntakeLoadingCard({
  title,
  body,
  testID,
}: {
  readonly title: string;
  readonly body: string;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <Card
      accessible
      accessibilityLabel={`${title}. ${body}`}
      accessibilityState={{ busy: true }}
      testID={testID}
    >
      <Text variant="heading" accessibilityRole="header">
        {title}
      </Text>
      <Text color={colors.mutedForeground}>{body}</Text>
    </Card>
  );
}

/**
 * Calming skeleton that mirrors the proof-read step while it loads or saves
 * (03_guided_intake_3): a question card with a short subtitle and four wide
 * option rows. No shimmer.
 */
export function IntakeStepSkeleton() {
  return (
    <View
      accessible
      accessibilityLabel={intakeCopy.loadingStep}
      accessibilityState={{ busy: true }}
      testID="step-skeleton"
    >
      <Card style={styles.card} elevated>
        <View style={styles.titleBlock}>
          <SkeletonBlock width={192} height={28} />
          <SkeletonBlock width={256} height={16} pill />
        </View>
        <View style={styles.options}>
          {[0, 1, 2, 3].map((index) => (
            <SkeletonBlock key={index} height={56} />
          ))}
        </View>
      </Card>
    </View>
  );
}

/**
 * Calming skeleton that mirrors the review step while it loads or submits
 * (03_guided_intake_5_5_2): a header, a bordered five-row summary box, the
 * note toggle, and the scope notice, all as muted bars.
 */
export function IntakeReviewSkeleton() {
  const { colors } = useHamsahTheme();
  return (
    <View
      accessible
      accessibilityLabel={intakeCopy.loadingSummary}
      accessibilityState={{ busy: true }}
      testID="review-skeleton"
    >
      <Card style={styles.card} elevated>
        <View style={styles.titleBlock}>
          <SkeletonBlock width={128} height={24} pill />
          <SkeletonBlock width={256} height={16} pill />
        </View>
        <View
          style={[styles.summaryBox, { borderColor: colors.border }]}
          testID="review-skeleton-summary"
        >
          {[
            { label: 80, value: 96 },
            { label: 56, value: 64 },
            { label: 64, value: 128 },
            { label: 80, value: 96 },
            { label: 64, value: 112 },
          ].map((row, index) => (
            <View
              key={index}
              style={[
                styles.summaryRow,
                index > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: colors.border,
                },
              ]}
            >
              <SkeletonBlock width={row.label} height={16} pill />
              <SkeletonBlock width={row.value} height={16} pill />
            </View>
          ))}
        </View>
        <SkeletonBlock height={48} />
        <View style={styles.notice}>
          <SkeletonBlock width="100%" height={14} pill />
          <SkeletonBlock width={80} height={14} pill />
        </View>
      </Card>
    </View>
  );
}

/** Back-compat dispatcher: `review` mirrors the summary card, `step` a question. */
export function IntakeSkeleton({ kind }: { readonly kind: "step" | "review" }) {
  return kind === "review" ? <IntakeReviewSkeleton /> : <IntakeStepSkeleton />;
}

/** Header frame while a step loads: back button, title, and the five progress dots. */
export function IntakeHeaderSkeleton() {
  const { colors } = useHamsahTheme();
  return (
    <View style={styles.skeletonHeader} testID="intake-header-skeleton">
      <View style={styles.skeletonTitleRow}>
        <SkeletonBlock width={48} height={48} pill />
        <SkeletonBlock width={128} height={32} pill />
      </View>
      <View style={styles.skeletonDots}>
        {[0, 1, 2, 3, 4].map((index) => (
          <View
            key={index}
            style={[
              styles.skeletonDot,
              {
                backgroundColor: index === 0 ? colors.secondary : colors.muted,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

/** Full intake loading frame: header skeleton, step body skeleton, and a muted bottom bar. */
export function IntakeLoadingView() {
  return (
    <View style={styles.loadingView} testID="intake-skeleton-view">
      <IntakeHeaderSkeleton />
      <View style={styles.loadingBody}>
        <IntakeStepSkeleton />
      </View>
      <SkeletonBlock height={56} style={styles.loadingButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.lg },
  header: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: { flex: 1, gap: spacing.xxs },
  titleBlock: { gap: spacing.xs },
  options: { gap: spacing.xs },
  summaryBox: {
    borderWidth: 1,
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
  },
  summaryRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  notice: { gap: spacing.xs },
  skeletonHeader: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  skeletonTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  skeletonDots: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  skeletonDot: { flex: 1, height: 10, borderRadius: radii.pill },
  loadingView: { flex: 1 },
  loadingBody: { flex: 1 },
  loadingButton: { marginBottom: spacing.md },
});
