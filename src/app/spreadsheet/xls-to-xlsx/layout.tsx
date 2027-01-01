import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Convert XLS to XLSX", description: "Convert legacy XLS spreadsheets to modern XLSX workbooks.", path: "/spreadsheet/xls-to-xlsx", category: "BusinessApplication", keywords: ["XLS to XLSX", "convert XLS", "Excel converter"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
