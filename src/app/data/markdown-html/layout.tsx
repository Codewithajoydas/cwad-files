import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Markdown to HTML", description: "Convert Markdown to HTML and HTML to Markdown.", path: "/data/markdown-html", category: "DeveloperApplication", keywords: ["Markdown to HTML", "HTML to Markdown", "Markdown converter"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
