import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";

export const metadata = createToolMetadata({
    title: "Compress PDF",
    description: "Reduce PDF file size locally while preserving document quality.",
    path: "/pdf/compress",
    category: "DocumentApplication",
    keywords: ["compress PDF", "reduce PDF size", "PDF optimizer"],
});

export default function Layout({ children }: { children: ReactNode }) {
    return <>{children}</>;
}
