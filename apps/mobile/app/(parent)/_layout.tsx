import { Stack } from "expo-router";

export default function ParentLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="home" />
      <Stack.Screen name="intake" />
      <Stack.Screen name="safety/[conversationId]" />
      <Stack.Screen name="child/[id]" />
      <Stack.Screen name="situation/[id]" />
      <Stack.Screen
        name="child-editor"
        options={{ presentation: "transparentModal", animation: "fade" }}
      />
      <Stack.Screen
        name="settings"
        options={{ presentation: "transparentModal", animation: "fade" }}
      />
    </Stack>
  );
}
