import { StyleSheet, View } from "react-native";
import { Link } from "expo-router";
import { Card, Text } from "@/components/ui";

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
      <View style={styles.body}>
        <Text variant="display" accessibilityRole="header">
          أهلاً بك
        </Text>
        <Text variant="caption">
          مساحة هادئة لدعمك في خطوات التربية اليومية.
        </Text>
        <Card>
          <Text variant="heading" accessibilityRole="header">
            لنبدأ معًا
          </Text>
          <Text variant="body">أضف طفلك لبدء رحلتكم في همسة.</Text>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notice: { paddingHorizontal: 16, paddingTop: 8, gap: 4 },
  noticeContent: {},
  link: { textDecorationLine: "underline" },
  body: { paddingHorizontal: 16, gap: 12 },
});
