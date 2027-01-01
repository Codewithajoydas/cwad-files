import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Convert JSON YAML XML", description: "Convert JSON, YAML, and XML data formats locally.", path: "/data/convert", category: "DeveloperApplication", keywords: ["JSON converter", "YAML converter", "XML converter"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
