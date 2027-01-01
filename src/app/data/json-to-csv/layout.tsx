import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "JSON to CSV", description: "Convert JSON arrays into downloadable CSV files.", path: "/data/json-to-csv", category: "DeveloperApplication", keywords: ["JSON to CSV", "convert JSON", "JSON export"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
