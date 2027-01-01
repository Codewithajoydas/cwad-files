import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Convert XLSX to XLS", description: "Convert XLSX spreadsheets to legacy XLS workbooks.", path: "/spreadsheet/xlsx-to-xls", category: "BusinessApplication", keywords: ["XLSX to XLS", "convert XLSX", "Excel converter"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
