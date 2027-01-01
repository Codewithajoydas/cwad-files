import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";

export const metadata = createToolMetadata({
    title: "Split PDF",
    description: "Extract selected PDF pages or split a PDF into separate documents.",
    path: "/pdf/split",
    category: "DocumentApplication",
    keywords: ["split PDF", "extract PDF pages", "PDF page splitter"],
});

export default function Layout({ children }: { children: ReactNode }) {
    return <>{children}</>;
}
