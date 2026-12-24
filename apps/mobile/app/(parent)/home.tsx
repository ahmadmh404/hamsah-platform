import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/expo";
import { useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Button, Card, Screen, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { HomeApiError, fetchHome, type ClerkTokenGetter } from "@/lib/api/home";

type HomeState =
  | { readonly type: "loading" }
  | { readonly type: "first_run" }
  | { readonly type: "placeholder" }
  | { readonly type: "error" };

export default function HomeScreen() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const router = useRouter();
  const { colors } = useHamsahTheme();
  const [state, setState] = useState<HomeState>({ type: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetchHome(getToken as ClerkTokenGetter);
        if (cancelled) return;
        setState({
          type: response.isFirstRun ? "first_run" : "placeholder",
        });
      } catch (error) {
        if (cancelled) return;
        if (error instanceof HomeApiError && error.code === "unauthenticated") {
          router.replace("/sign-in");
          return;
        }
        setState({ type: "error" });
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getToken, router, attempt]);

  const retry = useCallback(() => {
    setState({ type: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  return (
    <Screen testID="parent-home" scroll={false}>
      <Text variant="display" accessibilityRole="header">
        أهلاً بك
      </Text>
      <Text variant="caption" color={colors.mutedForeground}>
        مساحة هادئة لدعمك في خطوات التربية اليومية.
      </Text>

      {state.type === "loading" ? (
        <Card testID="home-loading">
          <View
            accessibilityLabel="جاري التحميل"
            accessibilityState={{ busy: true }}
            style={styles.loading}
          >
            <ActivityIndicator color={colors.primary} />
            <Text>جاري التحميل</Text>
          </View>
        </Card>
      ) : null}

      {state.type === "first_run" ? (
        <Card testID="home-first-run">
          <Text variant="heading" accessibilityRole="header">
            لنبدأ معًا
          </Text>
          <Text variant="body" color={colors.mutedForeground}>
            أضف طفلك لبدء رحلتكم في همسة.
          </Text>
        </Card>
      ) : null}

      {state.type === "placeholder" ? (
        <Card testID="home-placeholder">
          <Text variant="heading" accessibilityRole="header">
            أهلاً بعودتك
          </Text>
          <Text variant="body" color={colors.mutedForeground}>
            لا توجد تحديثات جديدة الآن.
          </Text>
        </Card>
      ) : null}

      {state.type === "error" ? (
        <Card testID="home-error" accessibilityLiveRegion="polite">
          <Text variant="heading" accessibilityRole="header">
            تعذر تحميل الصفحة الرئيسية
          </Text>
          <Text variant="body" color={colors.mutedForeground}>
            تحقق من اتصالك ثم حاول مرة أخرى.
          </Text>
          <Button
            label="إعادة المحاولة"
            variant="secondary"
            onPress={retry}
            testID="home-error-action"
          />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { alignItems: "center", gap: spacing.xs },
});
