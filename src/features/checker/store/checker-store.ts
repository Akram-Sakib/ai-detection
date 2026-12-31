import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { type Report, type TextType } from "../lib/types";

type CheckerState = {
  type: TextType;
  text: string;
  /** The report for `text` as it stands; editing the text clears it. */
  report: Report | null;
  setType: (type: TextType) => void;
  setText: (text: string) => void;
  setReport: (report: Report | null) => void;
  open: (saved: { type: TextType; text: string; report: Report }) => void;
};

/** What is on the checker page. The draft survives a reload. */
export const useCheckerStore = create<CheckerState>()(
  persist(
    (set) => ({
      type: "email",
      text: "",
      report: null,
      setType: (type) => set({ type, report: null }),
      setText: (text) => set({ text, report: null }),
      setReport: (report) => set({ report }),
      open: ({ type, text, report }) => set({ type, text, report }),
    }),
    {
      name: "tellmark-draft",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
