import React from "react";
import { StyleSheet, View } from "react-native";
import { libraryStrings } from "../../data/mockData";
import { spacing } from "../../theme/theme";
import type { LoadMoreStatus } from "../../utils/libraryViewModel";
import { AppText } from "../atoms/AppText";
import { Button } from "../atoms/Button";

export interface LoadMoreButtonProps {
  readonly status: LoadMoreStatus;
  readonly onPress: () => void;
}

/** Plain, understated «عرض المزيد». Busy while loading; on failure one calm line and a retry label. */
export const LoadMoreButton: React.FC<LoadMoreButtonProps> = ({
  status,
  onPress,
}) => {
  const label =
    status === "loading"
      ? libraryStrings.loadingMore
      : status === "failed"
        ? libraryStrings.retry
        : libraryStrings.loadMore;
  return (
    <View style={styles.wrap} testID="load-more">
      {status === "failed" ? (
        <AppText variant="caption" tone="muted">
          {libraryStrings.loadMoreFailed}
        </AppText>
      ) : null}
      <Button
        label={label}
        variant="tertiary"
        disabled={status === "loading"}
        onPress={onPress}
        accessibilityLabel={label}
        testID="load-more-button"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { alignItems: "center", paddingTop: spacing.xs },
});

export default LoadMoreButton;
