import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Convert Archive", description: "Convert between ZIP, TAR, TAR.GZ, and GZ archive formats.", path: "/archive/convert", category: "UtilitiesApplication", keywords: ["convert archive", "ZIP converter", "TAR converter"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
