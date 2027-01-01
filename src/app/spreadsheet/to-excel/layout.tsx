import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "CSV to Excel", description: "Convert CSV or JSON data into XLSX, XLS, or ODS spreadsheets.", path: "/spreadsheet/to-excel", category: "BusinessApplication", keywords: ["CSV to Excel", "JSON to Excel", "export spreadsheet"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
