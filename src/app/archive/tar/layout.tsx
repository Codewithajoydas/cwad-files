import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";
export const metadata = createToolMetadata({ title: "Create TAR Archive", description: "Create TAR, TAR.GZ, and GZ archives locally in your browser.", path: "/archive/tar", category: "UtilitiesApplication", keywords: ["create TAR", "TAR.GZ", "compress archive"] });
export default function Layout({ children }: { children: ReactNode }) { return <>{children}</>; }
