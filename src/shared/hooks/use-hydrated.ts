import { useSyncExternalStore } from "react";

type PersistedStore = {
  /** Missing where there is no local storage, such as during the build. */
  persist?: {
    hasHydrated: () => boolean;
    onFinishHydration: (listener: () => void) => () => void;
  };
};

const noSubscription = () => () => {};

/** Whether a persisted store has loaded what the browser saved. */
export function useHydrated({ persist }: PersistedStore): boolean {
  return useSyncExternalStore(
    persist?.onFinishHydration ?? noSubscription,
    () => persist?.hasHydrated() ?? true,
    () => false,
  );
}
