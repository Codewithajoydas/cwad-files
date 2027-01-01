import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";

export const metadata = createToolMetadata({
    title: "Convert Image",
    description: "Convert images between JPG, PNG, WebP, and other browser-supported formats.",
    path: "/image/convert",
    category: "ImageApplication",
    keywords: ["convert image", "JPG converter", "PNG converter", "WebP converter"],
});

export default function Layout({ children }: { children: ReactNode }) {
    return <>{children}</>;
}
