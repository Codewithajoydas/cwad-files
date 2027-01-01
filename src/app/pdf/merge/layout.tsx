import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";

export const metadata = createToolMetadata({
    title: "Merge PDF",
    description: "Combine multiple PDF documents into one file directly in your browser.",
    path: "/pdf/merge",
    category: "DocumentApplication",
    keywords: ["merge PDF", "combine PDF files", "PDF joiner"],
});

export default function Layout({ children }: { children: ReactNode }) {
    return <>{children}</>;
}
