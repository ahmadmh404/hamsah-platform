import React from "react";
import { I18nManager } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { BalooBhaijaan2_700Bold } from "@expo-google-fonts/baloo-bhaijaan-2";
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
} from "@expo-google-fonts/ibm-plex-sans-arabic";
import { ThemeProvider } from "./src/theme/ThemeProvider";
import { HomeRoute } from "./src/navigation/HomeRoute";
import { ChildLibraryRoute } from "./src/navigation/ChildLibraryRoute";
import { GuidedIntakeRoute } from "./src/navigation/GuidedIntakeRoute";
import type { RootStackParamList } from "./src/navigation/types";

// The app is Arabic-only. A native restart is needed the first time this flips.
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App(): React.JSX.Element | null {
  const [fontsLoaded] = useFonts({
    BalooBhaijaan2_700Bold,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
  });
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StatusBar style="auto" />
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{ headerShown: false }}
          >
            <Stack.Screen name="Home" component={HomeRoute} />
            <Stack.Screen name="ChildLibrary" component={ChildLibraryRoute} />
            <Stack.Screen
              name="GuidedIntake"
              component={GuidedIntakeRoute}
              options={{ gestureEnabled: false }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
