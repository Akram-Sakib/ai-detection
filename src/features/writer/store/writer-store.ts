import { type Report } from "@features/checker/lib/types";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { type WritingType } from "../lib/prompt";

type WriterState = {
  type: WritingType;
  /** What the person wants the text to say. */
  request: string;
  /** The type the draft was written as; the picker may have moved on. */
  draftType: WritingType;
  draft: string;
  /** The check of `draft` as it stands; editing the draft clears it. */
  report: Report | null;
  setType: (type: WritingType) => void;
  setRequest: (request: string) => void;
  setDraft: (draft: string, draftType?: WritingType) => void;
  setReport: (report: Report) => void;
};

/** What is on the write page. It survives a reload. */
export const useWriterStore = create<WriterState>()(
  persist(
    (set) => ({
      type: "email",
      request: "",
      draftType: "email",
      draft: "",
      report: null,
      setType: (type) => set({ type }),
      setRequest: (request) => set({ request }),
      setDraft: (draft, draftType) =>
        set((state) => ({
          draft,
          draftType: draftType ?? state.draftType,
          report: null,
        })),
      setReport: (report) => set({ report }),
    }),
    {
      name: "tellmark-writer",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
