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
import { MockRepository } from "./src/data/mockRepository";
import { AppThemeProvider } from "./src/state/AppThemeProvider";
import { ParentGateProvider } from "./src/state/ParentGateProvider";
import {
  ServicesProvider,
  type ServicesContextValue,
} from "./src/state/ServicesContext";
import { HomeRoute } from "./src/navigation/HomeRoute";
import { ChildLibraryRoute } from "./src/navigation/ChildLibraryRoute";
import { GuidedIntakeRoute } from "./src/navigation/GuidedIntakeRoute";
import { KidPlayerRoute } from "./src/navigation/KidPlayerRoute";
import { OneWeekCheckInRoute } from "./src/navigation/OneWeekCheckInRoute";
import { SupportRoute } from "./src/navigation/SupportRoute";
import { SettingsRoute } from "./src/navigation/SettingsRoute";
import { ChildEditorRoute } from "./src/navigation/ChildEditorRoute";
import { SituationRoute } from "./src/navigation/SituationRoute";
import type { RootStackParamList } from "./src/navigation/types";

// The app is Arabic-only. A native restart is needed the first time this flips.
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const Stack = createNativeStackNavigator<RootStackParamList>();

// In-memory backend until the real API exists. Swap `services`, `changes` and `loadHome` here.
const repository = new MockRepository();
const servicesValue: ServicesContextValue = {
  services: repository.services,
  changes: {
    subscribe: repository.subscribe,
    getVersion: repository.getVersion,
  },
  loadHome: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return repository.homeSnapshot();
  },
};

const sheetOptions = {
  presentation: "transparentModal",
  animation: "fade",
  gestureEnabled: false,
  contentStyle: { backgroundColor: "transparent" },
} as const;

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
      <ServicesProvider value={servicesValue}>
        <AppThemeProvider>
          <ParentGateProvider service={repository.parentGateService}>
            <StatusBar style="auto" />
            <NavigationContainer>
              <Stack.Navigator
                initialRouteName="Home"
                screenOptions={{ headerShown: false }}
              >
                <Stack.Screen name="Home" component={HomeRoute} />
                <Stack.Screen
                  name="ChildLibrary"
                  component={ChildLibraryRoute}
                />
                <Stack.Screen
                  name="GuidedIntake"
                  component={GuidedIntakeRoute}
                  options={{ gestureEnabled: false }}
                />
                <Stack.Screen name="Situation" component={SituationRoute} />
                <Stack.Screen name="Support" component={SupportRoute} />
                <Stack.Screen name="CheckIn" component={OneWeekCheckInRoute} />
                <Stack.Screen
                  name="Settings"
                  component={SettingsRoute}
                  options={sheetOptions}
                />
                <Stack.Screen
                  name="ChildEditor"
                  component={ChildEditorRoute}
                  options={sheetOptions}
                />
                <Stack.Screen
                  name="KidPlayer"
                  component={KidPlayerRoute}
                  options={{ gestureEnabled: false }}
                />
              </Stack.Navigator>
            </NavigationContainer>
          </ParentGateProvider>
        </AppThemeProvider>
      </ServicesProvider>
    </SafeAreaProvider>
  );
}
