import { useState } from "react";
import { useRouter } from "expo-router";
import { AppErrorScreen } from "@/features/app-state";

/** Unknown route: show the global error screen instead of a dead end. */
export default function NotFoundRoute() {
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);
  return (
    <AppErrorScreen
      testID="not-found-screen"
      onRetry={() => {
        if (retrying) return;
        setRetrying(true);
        if (router.canGoBack()) router.back();
        else router.replace("/(parent)/home");
      }}
      onBackToSignIn={() => router.replace("/(auth)/sign-in")}
    />
  );
}
