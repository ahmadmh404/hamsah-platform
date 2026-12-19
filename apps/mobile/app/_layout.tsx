import { Slot } from "expo-router";
import { Providers } from "@/lib/providers";
import { useColorScheme } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <Providers colorScheme={colorScheme ?? null}>
        <Slot />
      </Providers>
    </SafeAreaProvider>
  );
}
