import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Extract ZIP", description: "Preview and extract files from ZIP archives locally.", path: "/archive/extract", category: "UtilitiesApplication", keywords: ["extract ZIP", "unzip online", "browse ZIP"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
