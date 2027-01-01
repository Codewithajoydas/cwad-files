import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Convert Video", description: "Convert video formats privately in your browser.", path: "/video/convert", category: "VideoApplication", keywords: ["convert video", "video converter", "MP4 converter"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
