import { StyleSheet, View } from "react-native";
import { Link } from "expo-router";
import { Text } from "@/components/ui";
import { HomeScreenView } from "@/features/home/components/organisms/HomeScreenView";

const noop = () => undefined;

export default function HomePreviewScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.notice}>
        <View style={styles.noticeContent}>
          <Text variant="caption">
            معاينة محلية للمحتوى العربي في الشاشة الرئيسية.
          </Text>
          <Link href="/(preview)/design-system">
            <Text variant="caption" style={styles.link}>
              فتح معاينة المكوّنات
            </Text>
          </Link>
        </View>
      </View>
      <HomeScreenView
        state={{ type: "first_run" }}
        onSelectChild={noop}
        onSnoozeCheckIn={noop}
        onRetryChildren={noop}
        onRetryHome={noop}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notice: { paddingHorizontal: 16, paddingTop: 8, gap: 4 },
  noticeContent: {},
  link: { textDecorationLine: "underline" },
});
