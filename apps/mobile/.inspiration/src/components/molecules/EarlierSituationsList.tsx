import React, { useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { homeStrings } from "../../data/mockData";
import { useTheme } from "../../hooks/useTheme";
import { layout, radii, spacing, type Palette } from "../../theme/theme";
import type { RecentSituation } from "../../types/home";
import { formatDayMonth, formatSituationTitle } from "../../utils/formatters";
import { AppText } from "../atoms/AppText";
import { Icon } from "../atoms/Icon";

export interface EarlierSituationsListProps {
  readonly situations: readonly RecentSituation[];
  readonly childFirstName: string;
  readonly onOpenSituation: (conversationId: string) => void;
  readonly onOpenLibrary: () => void;
}

/** Bounded to three text rows by the view model, so a plain map is correct here (no nested virtualized list). */
export const EarlierSituationsList: React.FC<EarlierSituationsListProps> = ({
  situations,
  childFirstName,
  onOpenSituation,
  onOpenLibrary,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View style={styles.section} testID="earlier-situations">
      <AppText variant="caption" tone="muted">
        {homeStrings.earlierSection}
      </AppText>
      <View style={styles.list}>
        {situations.map((item, index) => {
          const title = formatSituationTitle(
            item.triggerContext,
            item.behaviorType,
          );
          const date = formatDayMonth(item.createdAt);
          return (
            <Pressable
              key={item.conversationId}
              onPress={() => onOpenSituation(item.conversationId)}
              accessibilityRole="button"
              accessibilityLabel={`${title}، ${date}`}
              style={[styles.row, index > 0 && styles.divider]}
            >
              <View style={styles.rowTitle}>
                <AppText numberOfLines={2}>{title}</AppText>
              </View>
              <AppText variant="caption" tone="muted">
                {date}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        onPress={onOpenLibrary}
        accessibilityRole="button"
        accessibilityLabel={homeStrings.allSituationsOf(childFirstName)}
        style={styles.link}
        testID="all-situations-link"
      >
        <AppText variant="button" tone="primary">
          {homeStrings.allSituationsOf(childFirstName)}
        </AppText>
        <Icon name="chevron-right" size={18} directional />
      </Pressable>
    </View>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    section: { gap: spacing.sm, paddingTop: spacing.xs },
    list: {
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: radii.card,
      paddingHorizontal: spacing.md,
    },
    row: {
      minHeight: layout.minTapTarget,
      paddingVertical: spacing.sm,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.md,
    },
    rowTitle: { flex: 1 },
    divider: { borderTopWidth: 1, borderTopColor: palette.border },
    link: {
      minHeight: layout.minTapTarget,
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: spacing.xs,
      paddingHorizontal: spacing.xs,
    },
  });

export default EarlierSituationsList;
