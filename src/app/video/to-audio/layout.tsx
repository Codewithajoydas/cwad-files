import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Video to Audio", description: "Extract MP3, WAV, or AAC audio tracks from video files.", path: "/video/to-audio", category: "VideoApplication", keywords: ["video to audio", "extract audio", "MP4 to MP3"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
