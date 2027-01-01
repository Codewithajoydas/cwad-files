import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "CSV to JSON", description: "Parse CSV data and convert it into JSON.", path: "/data/csv-to-json", category: "DeveloperApplication", keywords: ["CSV to JSON", "convert CSV", "CSV parser"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
