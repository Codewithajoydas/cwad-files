import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Merge ZIP Archives", description: "Combine multiple ZIP archives into one downloadable archive.", path: "/archive/merge", category: "UtilitiesApplication", keywords: ["merge ZIP", "combine ZIP files", "join archives"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
