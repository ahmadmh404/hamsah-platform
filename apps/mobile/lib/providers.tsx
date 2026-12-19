"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ClerkProvider } from "@clerk/expo";
import { useState } from "react";
import { Platform } from "react-native";

interface ProvidersProps {
  children: React.ReactNode;
  colorScheme?: "light" | "dark" | null;
}

export function Providers({ children, colorScheme }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  const clerkPublishableKey =
    process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";

  return (
    <QueryClientProvider client={queryClient}>
      <ClerkProvider publishableKey={clerkPublishableKey}>
        {children}
        {__DEV__ && Platform.OS !== "web" && <ReactQueryDevtools />}
      </ClerkProvider>
    </QueryClientProvider>
  );
}
