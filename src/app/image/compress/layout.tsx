import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";

export const metadata = createToolMetadata({
    title: "Compress Image",
    description: "Compress JPG, PNG, and WebP images online without uploading files.",
    path: "/image/compress",
    category: "ImageApplication",
    keywords: ["compress image", "reduce image size", "image optimizer", "JPG compressor", "PNG compressor"],
});

export default function ImageCompressLayout({
    children,
}: {
    children: ReactNode;
}) {
    return <>{children}</>;
}
