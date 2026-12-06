"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { useState } from "react";
export default function Providers({ children }: { children: React.ReactNode }) {
  // useState → create the QueryClient only ONE time
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
