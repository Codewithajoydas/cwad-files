import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";

export const metadata = createToolMetadata({
    title: "PDF to Images",
    description: "Convert PDF pages into downloadable PNG or JPG images.",
    path: "/pdf/to-image",
    category: "DocumentApplication",
    keywords: ["PDF to image", "PDF to JPG", "PDF to PNG"],
});

export default function Layout({ children }: { children: ReactNode }) {
    return <>{children}</>;
}
