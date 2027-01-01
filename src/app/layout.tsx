// app/layout.tsx
import type { Metadata } from "next";
import type { Viewport } from "next";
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
    metadataBase: new URL("https://cwad-files.codewithajoydas.in"),
    title: {
        default: "CWAD Files — Free Online File Tools",
        template: "%s | CWAD Files",
    },
    description:
        "Free, fast, private, client-side tools to convert, compress, resize, trim, merge, and manage images, PDFs, videos, audio, archives, spreadsheets, and data directly in your browser.",
    applicationName: "CWAD Files",
    authors: [{ name: "CodeWithAjoyDas", url: "https://codewithajoydas.in" }],
    creator: "CodeWithAjoyDas",
    publisher: "CodeWithAjoyDas",
    keywords: [
        "file converter",
        "client-side tools",
        "image compressor",
        "PDF converter",
        "video converter",
        "audio converter",
        "ZIP converter",
        "spreadsheet converter",
    ],
    category: "Utilities",
    referrer: "origin-when-cross-origin",
    manifest: "/icons/site.webmanifest",
    icons: {
        icon: [
            { url: "/favicon.ico", sizes: "any" },
            { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
            { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
            { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
            { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
        apple: "/icons/apple-touch-icon.png",
        shortcut: "/favicon.ico",
    },
    alternates: {
        canonical: "https://cwad-files.codewithajoydas.in",
    },
    robots: {
        index: true,
        follow: true,
        nocache: false,
        googleBot: {
            index: true,
            follow: true,
            noimageindex: false,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
    openGraph: {
        type: "website",
        locale: "en_US",
        url: "https://cwad-files.codewithajoydas.in",
        siteName: "CWAD Files",
        title: "CWAD Files — Free Online File Tools",
        description:
            "Convert, compress, resize, trim, merge, and manage files privately in your browser.",
        images: [
            {
                url: "/icon-512.png",
                width: 512,
                height: 512,
                alt: "CWAD Files",
            },
        ],
    },
    twitter: {
        card: "summary",
        title: "CWAD Files — Free Online File Tools",
        description:
            "Free, private, browser-based file conversion and productivity tools.",
        images: ["/icon-512.png"],
        creator: "@codewithajoydas",
    },
    appleWebApp: {
        capable: true,
        title: "CWAD Files",
        statusBarStyle: "default",
    },
    formatDetection: {
        telephone: false,
        date: false,
        address: false,
        email: false,
        url: false,
    },
    other: {
        "HandheldFriendly": "true",
        "MobileOptimized": "width",
        "theme-color": "#09090b",
        "color-scheme": "light dark",
    },
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#09090b" },
    ],
    colorScheme: "light dark",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.className} antialiased`}>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            "@context": "https://schema.org",
                            "@graph": [
                                {
                                    "@type": "Organization",
                                    "@id": "https://cwad-files.codewithajoydas.in/#organization",
                                    name: "CodeWithAjoyDas",
                                    url: "https://codewithajoydas.in",
                                },
                                {
                                    "@type": "WebSite",
                                    "@id": "https://cwad-files.codewithajoydas.in/#website",
                                    url: "https://cwad-files.codewithajoydas.in",
                                    name: "CWAD Files",
                                    description:
                                        "Free browser-based file conversion and utility tools.",
                                    publisher: {
                                        "@id": "https://cwad-files.codewithajoydas.in/#organization",
                                    },
                                    inLanguage: "en-US",
                                },
                                {
                                    "@type": "WebApplication",
                                    "@id": "https://cwad-files.codewithajoydas.in/#application",
                                    name: "CWAD Files",
                                    url: "https://cwad-files.codewithajoydas.in",
                                    applicationCategory: "UtilitiesApplication",
                                    operatingSystem: "Any",
                                    isAccessibleForFree: true,
                                    browserRequirements: "Requires JavaScript",
                                    offers: {
                                        "@type": "Offer",
                                        price: "0",
                                        priceCurrency: "USD",
                                    },
                                },
                            ],
                        }),
                    }}
                />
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
