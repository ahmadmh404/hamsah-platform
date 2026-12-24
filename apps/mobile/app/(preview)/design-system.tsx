import { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import {
  Button,
  Card,
  Divider,
  OptionCard,
  Screen,
  Text,
  TextField,
} from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";

export default function DesignSystemPreviewScreen() {
  const { colors } = useHamsahTheme();
  const [selected, setSelected] = useState(true);
  const [name, setName] = useState("");

  return (
    <Screen testID="design-system-preview">
      <Text variant="title" accessibilityRole="header">
        مساحة معاينة المكوّنات
      </Text>
      <Text variant="caption" color={colors.mutedForeground}>
        شاشة تطوير داخلية لقياس الألوان والخطوط واتجاه القراءة على الهاتف.
      </Text>
      <Text variant="display" accessibilityRole="header">
        همسة هادئة لطفلك
      </Text>
      <Card>
        <Text variant="caption" color={colors.mutedForeground}>
          معاينة الخط العربي
        </Text>
        <Text variant="bodyLarge">
          طفلي يرفض النوم؛ سأجرّب أن أقترب بهدوء وأمنحه خيارين بسيطين.
        </Text>
        <Text variant="caption" writingDirection="ltr" align="start">
          Latin and numbers: 12345
        </Text>
        <Text variant="caption" align="center">
          IBM Plex Sans Arabic · ١٢٣ · همسة
        </Text>
      </Card>

      <View style={styles.actions}>
        <Button label="ابدأ الآن" onPress={() => undefined} />
        <Button
          label="خيار ثانوي"
          variant="secondary"
          onPress={() => undefined}
        />
      </View>

      <Card elevated>
        <Text variant="heading" accessibilityRole="header">
          موقف وقت النوم
        </Text>
        <Text variant="bodyLarge">
          اقترب بهدوء وامنح طفلك خيارين بسيطين قبل بدء الروتين.
        </Text>
        <Divider />
        <Text variant="caption" color={colors.mutedForeground}>
          دعم عملي ولطيف للوالدين.
        </Text>
      </Card>

      <OptionCard
        label="جرّب هذا الخيار"
        description="اضغط لتحديد البطاقة؛ لا يعتمد التحديد على اللون وحده."
        selected={selected}
        onPress={() => setSelected((value) => !value)}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={spacing.xl}
      >
        <TextField
          label="اسم تجريبي"
          placeholder="اكتب هنا"
          value={name}
          onChangeText={setName}
          autoCorrect={false}
          returnKeyType="done"
        />
      </KeyboardAvoidingView>

      <View style={styles.safeAction}>
        <Button
          label="إجراء ثابت أسفل الصفحة"
          variant="quiet"
          onPress={() => undefined}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.xs },
  safeAction: {
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "transparent",
  },
});
