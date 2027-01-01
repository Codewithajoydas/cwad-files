import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Compress Video", description: "Reduce video file size locally using browser-based FFmpeg processing.", path: "/video/compress", category: "VideoApplication", keywords: ["compress video", "reduce video size", "video compressor"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
