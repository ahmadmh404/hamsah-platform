import React, { useMemo } from "react";
import { Image, StyleSheet, View } from "react-native";
import {
  homeIllustration,
  homeStrings,
  intakeStrings,
} from "../../data/mockData";
import { useTheme } from "../../hooks/useTheme";
import { radii, spacing, type Palette } from "../../theme/theme";
import { AppText } from "../atoms/AppText";
import { Card } from "../atoms/Card";

export interface IntakeInterstitialProps {
  readonly childName: string;
}

/** Calm full-screen «preparing» card. A static bar, no shimmer. */
export const IntakeInterstitial: React.FC<IntakeInterstitialProps> = ({
  childName,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View
      style={styles.center}
      testID="intake-preparing"
      accessibilityLiveRegion="polite"
    >
      <Card>
        <View style={styles.content}>
          <Image
            source={homeIllustration}
            style={styles.image}
            accessibilityLabel={homeStrings.illustrationAlt}
          />
          <View style={styles.texts}>
            <AppText variant="displayMd" accessibilityRole="header">
              {intakeStrings.preparingTitle}
            </AppText>
            <AppText tone="muted">
              {intakeStrings.preparingBody(childName)}
            </AppText>
          </View>
          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityLabel={intakeStrings.preparingA11y}
          >
            <View style={styles.fill} />
          </View>
        </View>
      </Card>
    </View>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    center: { flex: 1, justifyContent: "center", paddingVertical: spacing.xl },
    content: { alignItems: "center", gap: spacing.lg },
    image: {
      width: 80,
      height: 80,
      borderRadius: radii.card,
      borderWidth: 1,
      borderColor: palette.border,
    },
    texts: { alignItems: "center", gap: spacing.sm },
    track: {
      width: "100%",
      maxWidth: 240,
      height: 8,
      borderRadius: radii.full,
      backgroundColor: palette.secondary,
      overflow: "hidden",
    },
    fill: {
      width: "66%",
      height: "100%",
      borderRadius: radii.full,
      backgroundColor: palette.primary,
    },
  });

export default IntakeInterstitial;
