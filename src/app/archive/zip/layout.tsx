import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Create ZIP", description: "Create a ZIP archive from multiple files in your browser.", path: "/archive/zip", category: "UtilitiesApplication", keywords: ["create ZIP", "ZIP archive", "compress files"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
