import React, { useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { radii, spacing, type Palette } from "../../theme/theme";
import type { SituationRowData } from "../../types/library";
import {
  formatDayMonthYear,
  formatSituationTitle,
  getSituationBadgeLabel,
} from "../../utils/formatters";
import { AppText } from "../atoms/AppText";
import { Badge } from "../atoms/Badge";

export interface SituationRowProps {
  readonly situation: SituationRowData;
  readonly onOpen: (conversationId: string) => void;
}

export const SituationRow: React.FC<SituationRowProps> = ({
  situation,
  onOpen,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const title = formatSituationTitle(
    situation.triggerContext,
    situation.behaviorType,
  );
  const date = formatDayMonthYear(situation.createdAt);
  const badge = getSituationBadgeLabel(situation.state, situation.needsCheckIn);
  return (
    <Pressable
      onPress={() => onOpen(situation.conversationId)}
      accessibilityRole="button"
      accessibilityLabel={`${title}، ${date}، ${badge}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      testID={`situation-row-${situation.conversationId}`}
    >
      <View style={styles.texts}>
        <AppText numberOfLines={2}>{title}</AppText>
        <AppText variant="caption" tone="muted">
          {date}
        </AppText>
      </View>
      <Badge label={badge} />
    </Pressable>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    row: {
      minHeight: 64,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: radii.card,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.md,
    },
    pressed: { backgroundColor: palette.muted },
    texts: { flex: 1, gap: spacing.xs, minWidth: 0 },
  });

export default SituationRow;
