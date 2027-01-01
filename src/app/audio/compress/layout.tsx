import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Compress Audio", description: "Reduce audio bitrate and file size in your browser.", path: "/audio/compress", category: "MusicApplication", keywords: ["compress audio", "reduce MP3 size", "audio compressor"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
