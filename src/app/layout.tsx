// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { AppSidebar } from "@/components/layout/app-sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: {
        default: "FileTools — Convert, Compress & Resize",
        template: "%s | FileTools",
    },
    description:
        "Free, fast, client-side tools to compress, resize, crop, and convert images, PDFs, videos, and more directly in your browser.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.className} antialiased`}>
                <SidebarProvider>
                    <AppSidebar />
                    <SidebarInset>
                        <header className="flex h-14 sticky top-0 items-center gap-2 border-b px-4 bg-background z-10">
                            <SidebarTrigger className="-ml-1" />
                            <Separator
                                orientation="vertical"
                                className="mr-2 h-4"
                            />
                            <span className="text-sm font-medium text-muted-foreground">
                                FileTools Workspace
                            </span>
                        </header>
                        <main className="flex-1">{children}</main>
                    </SidebarInset>
                </SidebarProvider>
            </body>
        </html>
    );
}
