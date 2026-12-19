import { Stack } from 'expo-router';
import { BackHandler } from 'react-native';
import { useEffect } from 'react';

export default function KidLayout() {
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => backHandler.remove();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}
    >
      <Stack.Screen name="player" />
    </Stack>
  );
}