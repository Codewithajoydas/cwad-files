import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "JSON CSV to SQL", description: "Generate SQL INSERT statements from JSON or CSV data.", path: "/data/to-sql", category: "DeveloperApplication", keywords: ["CSV to SQL", "JSON to SQL", "generate SQL"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
