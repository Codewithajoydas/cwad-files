import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Trim Audio", description: "Cut exact segments from an audio track and download the result.", path: "/audio/trim", category: "MusicApplication", keywords: ["trim audio", "cut audio", "audio clipper"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
