"use client";

import { useCheckerStore } from "@features/checker/store/checker-store";
import { useHistoryStore } from "@features/history/store/history-store";
import { useWriterStore } from "@features/writer/store/writer-store";
import { ThemeProvider } from "next-themes";
import { type ReactNode, useEffect } from "react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: ReactNode }) {
  // The pages are built ahead of time, so saved data loads after the first render.
  useEffect(() => {
    // `persist` is missing when the browser blocks local storage.
    for (const store of [useCheckerStore, useHistoryStore, useWriterStore]) {
      void (store as Partial<typeof store>).persist?.rehydrate();
    }
    // Another tab saved a check: load it, or this tab's next save drops it.
    const onStorage = ({ key }: StorageEvent) => {
      const { persist } = useHistoryStore;
      if (key === persist.getOptions().name) void persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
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
