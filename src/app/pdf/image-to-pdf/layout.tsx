import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";

export const metadata = createToolMetadata({
    title: "Images to PDF",
    description: "Convert JPG and PNG images into one downloadable PDF document.",
    path: "/pdf/image-to-pdf",
    category: "DocumentApplication",
    keywords: ["images to PDF", "JPG to PDF", "PNG to PDF"],
});

export default function Layout({ children }: { children: ReactNode }) {
    return <>{children}</>;
}
