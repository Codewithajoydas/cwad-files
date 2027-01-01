import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Convert Audio", description: "Convert audio between MP3, WAV, OGG, AAC, FLAC, and supported formats.", path: "/audio/convert", category: "MusicApplication", keywords: ["convert audio", "MP3 converter", "WAV converter"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
