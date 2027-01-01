import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Trim Video", description: "Cut the start and end of a video and download the trimmed clip.", path: "/video/trim", category: "VideoApplication", keywords: ["trim video", "cut video", "video clipper"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
