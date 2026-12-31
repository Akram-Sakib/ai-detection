import { HistoryList } from "@features/history/components/history-list";
import { type Metadata } from "next";

export const metadata: Metadata = { title: "History" };

export default function HistoryPage() {
  return <HistoryList />;
}
