import {
  BalooBhaijaan2_500Medium,
  BalooBhaijaan2_700Bold,
} from "@expo-google-fonts/baloo-bhaijaan-2";
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
} from "@expo-google-fonts/ibm-plex-sans-arabic";
import { useFonts } from "expo-font";
import { Stack, type ErrorBoundaryProps } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import {
  I18nManager,
  Platform,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { useHamsahTheme } from "@/design/theme";
import { AppThemeProvider } from "@/lib/app-theme";
import { Providers } from "@/lib/providers";
import { AppErrorScreen, AppLoadingScreen } from "@/features/app-state";
import { ParentGateProvider } from "@/features/parent-gate";
import { enforceNativeRtl } from "@/lib/rtl";
import "../global.css";

void SplashScreen.preventAutoHideAsync();

function RoutedApp() {
  const systemScheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    BalooBhaijaan2_500Medium,
    BalooBhaijaan2_700Bold,
  });
  const ready = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) return <AppLoadingScreen />;

  return (
    <SafeAreaProvider>
      <Providers colorScheme={systemScheme ?? undefined}>
        <AppThemeProvider>
          <ParentGateProvider>
            <ThemedStack />
          </ParentGateProvider>
        </AppThemeProvider>
      </Providers>
    </SafeAreaProvider>
  );
}

function ThemedStack() {
  const { colors } = useHamsahTheme();
  return (
    <View style={styles.rtlRoot} testID="app-rtl-root">
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen
          name="(parent)"
          options={{
            headerShown: false,
            contentStyle: { backgroundColor: "transparent" },
          }}
        />
        <Stack.Screen name="(kid)" options={{ headerShown: false }} />
        {__DEV__
          ? [
              <Stack.Screen
                key="preview-home"
                name="(preview)/home"
                options={{ headerShown: false }}
              />,
              <Stack.Screen
                key="preview-design-system"
                name="(preview)/design-system"
                options={{ headerShown: false }}
              />,
              <Stack.Screen
                key="preview-overlays"
                name="(preview)/overlays"
                options={{ headerShown: false }}
              />,
            ]
          : null}
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === "web") {
      const { document: webDocument } = globalThis as typeof globalThis & {
        document: {
          documentElement: { dir: string; lang: string };
          body: { dir: string };
        };
      };
      webDocument.documentElement.dir = "rtl";
      webDocument.documentElement.lang = "ar";
      webDocument.body.dir = "rtl";
    }
    // forceRTL only takes effect on the next reload.
    enforceNativeRtl(
      { isWeb: Platform.OS === "web", isRtl: I18nManager.isRTL },
      I18nManager,
    );
  }, []);

  return <RoutedApp />;
}

const styles = StyleSheet.create({
  rtlRoot: { flex: 1 },
});

/** Route-level loading screen while a route chunk suspends (app_2). */
export function SuspenseFallback() {
  return <AppLoadingScreen />;
}

/** Global route error screen for unexpected app errors (app_1). */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <AppErrorScreen onRetry={() => void retry()} />;
}
