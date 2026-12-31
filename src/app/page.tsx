// app/page.tsx
"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
    Search,
    Video,
    Music,
    FolderArchive,
    Table,
    FileCode,
    ArrowUpRight,
} from "lucide-react";

interface ToolItem {
    title: string;
    description: string;
    href: string;
    badge?: string;
}

interface ToolCategory {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    tools: ToolItem[];
}

const FILE_TOOL_CATEGORIES: ToolCategory[] = [
    {
        id: "video",
        label: "Video",
        icon: Video,
        tools: [
            {
                title: "Trim Video",
                description: "Cut start and end timestamps.",
                href: "/video/trim",
            },
            {
                title: "Video to Audio",
                description: "Extract MP3, WAV, or AAC tracks.",
                href: "/video/to-audio",
            },
        ],
    },
    {
        id: "audio",
        label: "Audio",
        icon: Music,
        tools: [
            {
                title: "Convert Audio",
                description: "MP3, WAV, OGG, AAC, and FLAC.",
                href: "/audio/convert",
            },
            {
                title: "Compress Audio",
                description: "Lower bitrate and file size.",
                href: "/audio/compress",
            },
            {
                title: "Trim Audio",
                description: "Cut exact segments from a track.",
                href: "/audio/trim",
            },
            {
                title: "Merge Audio",
                description: "Join multiple tracks into one file.",
                href: "/audio/merge",
            },
        ],
    },
    {
        id: "archive",
        label: "Archive",
        icon: FolderArchive,
        tools: [
            {
                title: "Create ZIP",
                description: "Bundle files into a .zip archive.",
                href: "/archive/zip",
            },
            {
                title: "Extract Archive",
                description: "Browse and save files from a ZIP.",
                href: "/archive/extract",
            },
            {
                title: "Merge ZIPs",
                description: "Combine two or more ZIPs into one.",
                href: "/archive/merge",
            },
            {
                title: "Create TAR / GZ",
                description: "Package into .tar, .tar.gz, or .gz.",
                href: "/archive/tar",
            },
            {
                title: "Archive Converter",
                description: "Switch between ZIP, TAR, TAR.GZ, and GZ.",
                href: "/archive/convert",
            },
            {
                title: "Inspect Archive",
                description: "Preview trees, sizes, and export manifests.",
                href: "/archive/inspect",
            },
        ],
    },
    {
        id: "spreadsheet",
        label: "Spreadsheet",
        icon: Table,
        tools: [
            {
                title: "XLSX to XLS",
                description: "Convert .xlsx to legacy .xls.",
                href: "/spreadsheet/xlsx-to-xls",
            },
            {
                title: "XLS to XLSX",
                description: "Upgrade legacy .xls to .xlsx.",
                href: "/spreadsheet/xls-to-xlsx",
            },
            {
                title: "XLS / XLSX to CSV",
                description: "Worker-backed export for large sheets.",
                href: "/spreadsheet/to-csv",
                badge: "worker",
            },
            {
                title: "CSV / JSON to Excel",
                description: "Export to XLSX, XLS, or ODS.",
                href: "/spreadsheet/to-excel",
            },
            {
                title: "Excel to JSON",
                description: "Turn sheet tabs into JSON arrays.",
                href: "/spreadsheet/to-json",
            },
            {
                title: "Excel to HTML Table",
                description: "Generate clean HTML table markup.",
                href: "/spreadsheet/to-html",
            },
            {
                title: "Merge Sheets",
                description: "Combine multiple Excel or CSV files.",
                href: "/spreadsheet/merge",
            },
        ],
    },
    {
        id: "data",
        label: "Data",
        icon: FileCode,
        tools: [
            {
                title: "JSON to CSV",
                description: "Convert JSON arrays to CSV.",
                href: "/data/json-to-csv",
            },
            {
                title: "CSV to JSON",
                description: "Parse CSV into typed JSON.",
                href: "/data/csv-to-json",
            },
            {
                title: "JSON / CSV to SQL",
                description: "Generate single or batched INSERTs.",
                href: "/data/to-sql",
            },
            {
                title: "YAML / XML / JSON",
                description: "Convert between JSON, YAML, and XML.",
                href: "/data/convert",
            },
            {
                title: "Markdown ↔ HTML",
                description: "Switch between Markdown and HTML.",
                href: "/data/markdown-html",
            },
            {
                title: "JSON Formatter",
                description: "Prettify, validate, or minify JSON.",
                href: "/data/json-format",
            },
        ],
    },
];

export default function HomePage() {
    const [search, setSearch] = useState("");
    const [activeCategory, setActiveCategory] = useState<string>("all");
    const searchInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    const filteredCategories = useMemo(() => {
        const q = search.trim().toLowerCase();

        return FILE_TOOL_CATEGORIES.filter(
            (cat) => activeCategory === "all" || cat.id === activeCategory,
        )
            .map((cat) => {
                if (!q) return cat;
                return {
                    ...cat,
                    tools: cat.tools.filter(
                        (t) =>
                            t.title.toLowerCase().includes(q) ||
                            t.description.toLowerCase().includes(q) ||
                            cat.label.toLowerCase().includes(q),
                    ),
                };
            })
            .filter((cat) => cat.tools.length > 0);
    }, [search, activeCategory]);

    const totalToolCount = FILE_TOOL_CATEGORIES.reduce(
        (sum, cat) => sum + cat.tools.length,
        0,
    );

    return (
        <div className="min-h-screen bg-background text-foreground">
            <div className="max-w-5xl mx-auto px-6 py-12 space-y-10">
                {/* Compact Header */}
                <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div className="space-y-1.5">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            CWAD Files
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {totalToolCount} local browser utilities. Nothing is
                            uploaded.
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            ref={searchInputRef}
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Filter tools..."
                            className="w-full h-9 pl-9 pr-8 rounded-md border bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                        />
                        <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden sm:inline-block rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                            /
                        </kbd>
                    </div>
                </header>

                {/* Underline Category Tabs */}
                <nav className="flex items-center gap-6 border-b overflow-x-auto no-scrollbar">
                    <button
                        type="button"
                        onClick={() => setActiveCategory("all")}
                        className={`pb-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
                            activeCategory === "all"
                                ? "border-foreground text-foreground font-medium"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        All
                        <span className="ml-1.5 font-mono text-xs text-muted-foreground">
                            {totalToolCount}
                        </span>
                    </button>

                    {FILE_TOOL_CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => setActiveCategory(cat.id)}
                            className={`pb-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
                                activeCategory === cat.id
                                    ? "border-foreground text-foreground font-medium"
                                    : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {cat.label}
                            <span className="ml-1.5 font-mono text-xs text-muted-foreground">
                                {cat.tools.length}
                            </span>
                        </button>
                    ))}
                </nav>

                {/* Tool Directory */}
                {filteredCategories.length === 0 ? (
                    <div className="py-16 text-center text-sm text-muted-foreground space-y-2">
                        <p>No tools match &ldquo;{search}&rdquo;.</p>
                        <button
                            type="button"
                            onClick={() => {
                                setSearch("");
                                setActiveCategory("all");
                            }}
                            className="text-foreground underline underline-offset-4 hover:opacity-80"
                        >
                            Clear filter
                        </button>
                    </div>
                ) : (
                    <div className="space-y-10">
                        {filteredCategories.map((cat) => {
                            const Icon = cat.icon;
                            return (
                                <section key={cat.id} className="space-y-3">
                                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                        <Icon className="w-3.5 h-3.5" />
                                        <h2>{cat.label}</h2>
                                    </div>

                                    <div className="border rounded-lg divide-y bg-card overflow-hidden">
                                        {cat.tools.map((tool) => (
                                            <Link
                                                key={tool.href}
                                                href={tool.href}
                                                className="group flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-muted/50 transition-colors"
                                            >
                                                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 min-w-0">
                                                    <div className="flex items-center gap-2 sm:w-52 shrink-0">
                                                        <span className="text-sm font-medium text-foreground group-hover:underline underline-offset-4">
                                                            {tool.title}
                                                        </span>
                                                        {tool.badge && (
                                                            <span className="font-mono text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-muted text-muted-foreground border">
                                                                {tool.badge}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-sm text-muted-foreground truncate">
                                                        {tool.description}
                                                    </span>
                                                </div>

                                                <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-40 group-hover:opacity-100 group-hover:text-foreground shrink-0 transition-opacity" />
                                            </Link>
                                        ))}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
