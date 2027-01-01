import type { ReactNode } from "react";
import { createToolMetadata } from "@/lib/seo";

export const metadata = createToolMetadata({
    title: "Crop Image",
    description: "Crop images online with an adjustable selection and download the result.",
    path: "/image/crop",
    category: "ImageApplication",
    keywords: ["crop image", "image cropper", "crop photos online"],
});

export default function Layout({ children }: { children: ReactNode }) {
    return <>{children}</>;
}
