import { useLocalSearchParams, useRouter } from "expo-router";
import { ChildEditorScreen } from "@/features/children/screens/ChildEditorScreen";

/** Route adapter: child editor overlay. A missing id opens add mode. */
export default function ChildEditorRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ childId?: string }>();
  const childId =
    typeof params.childId === "string" && params.childId.length > 0
      ? params.childId
      : null;
  return (
    <ChildEditorScreen
      childId={childId}
      onClose={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/(parent)/home");
      }}
    />
  );
}
