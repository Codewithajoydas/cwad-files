import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "JSON Formatter", description: "Format, validate, prettify, or minify JSON data.", path: "/data/json-format", category: "DeveloperApplication", keywords: ["JSON formatter", "JSON validator", "minify JSON"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
