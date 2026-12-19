import '@testing-library/jest-native';

const g = globalThis as any;

g.jest.mock('expo-router', () => ({
  ...g.jest.requireActual('expo-router'),
  useRouter: () => ({
    push: g.jest.fn(),
    replace: g.jest.fn(),
    back: g.jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
}));

g.jest.mock('@clerk/expo', () => ({
  useAuth: () => ({
    isSignedIn: false,
    isLoaded: true,
    userId: null,
  }),
  useSignIn: () => ({
    create: g.jest.fn(),
    verifyCode: g.jest.fn(),
    isLoaded: true,
  }),
  ClerkProvider: ({ children }: { children: React.ReactNode }) => children,
}));

g.jest.mock('@tanstack/react-query', () => ({
  ...g.jest.requireActual('@tanstack/react-query'),
  useQuery: g.jest.fn(),
  useMutation: g.jest.fn(),
  QueryClient: g.jest.fn(),
  QueryClientProvider: ({ children }: { children: React.ReactNode }) => children,
}));

g.jest.mock('react-native-reanimated', () => {
  return { default: { call: () => {} } };
});

g.jest.mock('expo-secure-store', () => ({
  getItemAsync: g.jest.fn(),
  setItemAsync: g.jest.fn(),
  deleteItemAsync: g.jest.fn(),
}));

g.jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: g.jest.fn(),
  cancelAllScheduledNotificationsAsync: g.jest.fn(),
  getPermissionsAsync: g.jest.fn().mockResolvedValue({ status: 'granted' }),
  requestPermissionsAsync: g.jest.fn().mockResolvedValue({ status: 'granted' }),
}));