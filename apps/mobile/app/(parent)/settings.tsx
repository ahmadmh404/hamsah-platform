import { useRouter } from "expo-router";
import { SettingsScreen } from "@/features/settings/screens/SettingsScreen";

/** Route adapter: settings and privacy overlay. */
export default function SettingsRoute() {
  const router = useRouter();
  return (
    <SettingsScreen
      onClose={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/(parent)/home");
      }}
      onEditChild={(childId) =>
        router.push({ pathname: "/(parent)/child-editor", params: { childId } })
      }
      onAddChild={() => router.push("/(parent)/child-editor")}
    />
  );
}
