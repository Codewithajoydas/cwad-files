import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Excel to CSV", description: "Convert XLS and XLSX workbooks to CSV or TSV online.", path: "/spreadsheet/to-csv", category: "BusinessApplication", keywords: ["Excel to CSV", "XLSX to CSV", "spreadsheet to CSV"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
