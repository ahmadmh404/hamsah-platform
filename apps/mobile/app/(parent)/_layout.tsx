import { Stack } from 'expo-router';
import { View, StyleSheet } from 'react-native';

export default function ParentLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="home" />
      <Stack.Screen name="child/[id]" />
      <Stack.Screen name="situation/[id]" />
    </Stack>
  );
}