import { Redirect } from "expo-router";
import { useAuth } from "@clerk/expo";
import { AppLoadingScreen } from "@/features/app-state";

export default function Index() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return <AppLoadingScreen />;
  }

  if (isSignedIn) {
    return <Redirect href="/(parent)/home" />;
  }

  return <Redirect href="/(auth)/sign-in" />;
}
