import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Inspect Archive", description: "Inspect archive contents, paths, and file sizes without uploading.", path: "/archive/inspect", category: "UtilitiesApplication", keywords: ["inspect archive", "archive viewer", "ZIP inspector"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
