import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Excel to HTML", description: "Convert spreadsheet sheets into clean HTML tables.", path: "/spreadsheet/to-html", category: "BusinessApplication", keywords: ["Excel to HTML", "spreadsheet table", "XLSX HTML"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
