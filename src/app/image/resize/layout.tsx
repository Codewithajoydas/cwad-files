import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";

export const metadata = createToolMetadata({
    title: "Resize Image",
    description: "Resize image dimensions privately in your browser and download the resized file.",
    path: "/image/resize",
    category: "ImageApplication",
    keywords: ["resize image", "change image dimensions", "image resizer"],
});

export default function Layout({ children }: { children: ReactNode }) {
    return <>{children}</>;
}
