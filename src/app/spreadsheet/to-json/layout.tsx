import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Excel to JSON", description: "Convert Excel workbook sheets into JSON arrays.", path: "/spreadsheet/to-json", category: "BusinessApplication", keywords: ["Excel to JSON", "XLSX to JSON", "spreadsheet JSON"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
