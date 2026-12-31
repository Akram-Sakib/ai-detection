"use client";

import { useCheckerStore } from "@features/checker/store/checker-store";
import { useHistoryStore } from "@features/history/store/history-store";
import { ThemeProvider } from "next-themes";
import { type ReactNode, useEffect } from "react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: ReactNode }) {
  // The pages are built ahead of time, so saved data loads after the first render.
  useEffect(() => {
    // `persist` is missing when the browser blocks local storage.
    for (const store of [useCheckerStore, useHistoryStore]) {
      void (store as Partial<typeof store>).persist?.rehydrate();
    }
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      storageKey="tellmark-theme"
      disableTransitionOnChange
    >
      {children}
      <Toaster position="bottom-center" />
    </ThemeProvider>
  );
}
