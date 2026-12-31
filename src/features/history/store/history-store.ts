import { type Report, type TextType } from "@features/checker/lib/types";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type SavedCheck = {
  id: string;
  createdAt: number;
  type: TextType;
  text: string;
  report: Report;
};

/** Browsers allow about 5 MB per site; this keeps well inside it. */
export const MAX_SAVED = 30;

type HistoryState = {
  checks: SavedCheck[];
  add: (check: Omit<SavedCheck, "id" | "createdAt">) => void;
  remove: (id: string) => void;
  restore: (check: SavedCheck) => void;
  clear: () => void;
};

const newestFirst = (checks: SavedCheck[]) =>
  [...checks].sort((a, b) => b.createdAt - a.createdAt).slice(0, MAX_SAVED);

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      checks: [],
      add: (check) =>
        set(({ checks }) => ({
          checks: newestFirst([
            { ...check, id: crypto.randomUUID(), createdAt: Date.now() },
            // Checking the same text again replaces its earlier entry.
            ...checks.filter(
              (saved) => saved.text !== check.text || saved.type !== check.type,
            ),
          ]),
        })),
      remove: (id) =>
        set(({ checks }) => ({ checks: checks.filter((c) => c.id !== id) })),
      restore: (check) =>
        set(({ checks }) => ({ checks: newestFirst([check, ...checks]) })),
      clear: () => set({ checks: [] }),
    }),
    {
      name: "tellmark-history",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
