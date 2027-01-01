import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Merge Spreadsheet Files", description: "Combine multiple Excel or CSV files into a single spreadsheet.", path: "/spreadsheet/merge", category: "BusinessApplication", keywords: ["merge Excel", "combine spreadsheets", "merge CSV"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
