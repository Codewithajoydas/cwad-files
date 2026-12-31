"use client";
import React, { useState, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Image as ImageIcon,
    FileText,
    Video,
    Music,
    FolderArchive,
    FileCode,
    Table,
    ChevronRight,
    Search,
    Wrench,
    Home,
    X,
} from "lucide-react";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInput,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarRail,
} from "@/components/ui/sidebar";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { FILE_TOOL_CATEGORIES } from "../../../constants/FILE_TOOL_CATEGORIES";
const ICON_MAP: Record<string, React.ElementType> = {
    Image: ImageIcon,
    FileText,
    Video,
    Music,
    FolderArchive,
    FileCode,
    Table,
};
function normalizePath(path: string): string {
    if (!path) return "/";
    const trimmed = path.replace(/\/+$/, "");
    return trimmed === "" ? "/" : trimmed;
}
export function AppSidebar() {
    const rawPathname = usePathname();
    const pathname = normalizePath(rawPathname);
    const [searchQuery, setSearchQuery] = useState("");
    const allCategories = useMemo(
        () => Object.values(FILE_TOOL_CATEGORIES),
        [],
    );
    const totalTools = useMemo(
        () => allCategories.reduce((sum, cat) => sum + cat.tools.length, 0),
        [allCategories],
    );
    const categories = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return allCategories;
        return allCategories
            .map((category) => ({
                ...category,
                tools: category.tools.filter(
                    (tool) =>
                        tool.label.toLowerCase().includes(query) ||
                        tool.description.toLowerCase().includes(query) ||
                        category.label.toLowerCase().includes(query),
                ),
            }))
            .filter((category) => category.tools.length > 0);
    }, [allCategories, searchQuery]);
    const isHomeActive = pathname === "/";
    return (
        <Sidebar collapsible="icon" className="bg-background">
            {/* Header */}
            <SidebarHeader className="bg-background gap-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            tooltip="CWAD Files"
                        >
                            <Link href="/" className="flex items-center gap-2">
                                <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <img src={"/icons/icon-192.png"} alt="Cwad Files" className="rounded-sm"/>
                                </div>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-semibold">
                                        CWAD Files
                                    </span>
                                    <span className="truncate text-xs text-muted-foreground">
                                        100% Client-Side
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                {/* Search Input (hidden automatically when collapsed to icon mode) */}
                <div className="relative group-data-[collapsible=icon]:hidden">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <SidebarInput
                        placeholder="Search tools..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8 pr-7"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            aria-label="Clear search"
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            <X className="size-3.5" />
                        </button>
                    )}
                </div>
            </SidebarHeader>
            {/* Main Content */}
            <SidebarContent className="bg-background">
                {/* Quick Home Link */}
                <SidebarGroup>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                isActive={isHomeActive}
                                tooltip="All Tools"
                                className={
                                    isHomeActive
                                        ? "bg-primary! text-primary-foreground! font-medium shadow-sm hover:bg-primary/90! hover:text-primary-foreground!"
                                        : ""
                                }
                            >
                                <Link
                                    className="flex items-center gap-2"
                                    href="/"
                                >
                                    <Home className="size-4" />
                                    <span>All Tools</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>
                {/* Categories & Tools (all open by default) */}
                <SidebarGroup>
                    <SidebarGroupLabel>Categories</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu className="">
                            {categories.length === 0 ? (
                                <p className="px-2 py-4 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                                    No tools match &ldquo;{searchQuery}&rdquo;
                                </p>
                            ) : (
                                categories.map((category) => {
                                    const Icon =
                                        ICON_MAP[category.icon] ?? FileText;
                                    const isCategoryActive =
                                        category.tools.some(
                                            (tool) =>
                                                normalizePath(tool.slug) ===
                                                pathname,
                                        );
                                    return (
                                        <Collapsible
                                            key={category.id}
                                            defaultOpen={true}
                                            className="group/collapsible"
                                        >
                                            <SidebarMenuItem className="">
                                                <CollapsibleTrigger >
                                                    <SidebarMenuButton
                                                        tooltip={category.label}
                                                        isActive={
                                                            isCategoryActive
                                                        }
                                                        className={
                                                            isCategoryActive
                                                                ? "text-primary font-semibold bg-primary/10 hover:bg-primary/15 "
                                                                : ""
                                                        }
                                                    >
                                                        <Icon
                                                            className={`size-4 ${
                                                                isCategoryActive
                                                                    ? "text-primary"
                                                                    : ""
                                                            }`}
                                                        />
                                                        <span>
                                                            {category.label}
                                                        </span>
                                                        <ChevronRight className="ml-auto size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                                    </SidebarMenuButton>
                                                </CollapsibleTrigger>
                                                <CollapsibleContent>
                                                    <SidebarMenuSub>
                                                        {category.tools.map(
                                                            (tool) => {
                                                                const isToolActive =
                                                                    normalizePath(
                                                                        tool.slug,
                                                                    ) ===
                                                                    pathname;
                                                                return (
                                                                    <SidebarMenuSubItem
                                                                        key={
                                                                            tool.id
                                                                        }
                                                                        className=""
                                                                    >
                                                                        <SidebarMenuSubButton
                                                                            isActive={
                                                                                isToolActive
                                                                            }
                                                                            className={
                                                                                isToolActive
                                                                                    ? "bg-primary! text-primary-foreground! font-medium shadow-sm hover:bg-primary/90! hover:text-primary-foreground! rounded-md"
                                                                                    : "hover:bg-muted"
                                                                            }
                                                                        >
                                                                            <Link
                                                                                href={
                                                                                    tool.slug
                                                                                }
                                                                                aria-current={
                                                                                    isToolActive
                                                                                        ? "page"
                                                                                        : undefined
                                                                                }
                                                                                className="flex items-center gap-2 "
                                                                            >
                                                                                {isToolActive && (
                                                                                    <span className="size-1.5 rounded-full bg-primary-foreground shrink-0" />
                                                                                )}
                                                                                <span className="">
                                                                                    {
                                                                                        tool.label
                                                                                    }
                                                                                </span>
                                                                            </Link>
                                                                        </SidebarMenuSubButton>
                                                                    </SidebarMenuSubItem>
                                                                );
                                                            },
                                                        )}
                                                    </SidebarMenuSub>
                                                </CollapsibleContent>
                                            </SidebarMenuItem>
                                        </Collapsible>
                                    );
                                })
                            )}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            {/* Footer */}
            <SidebarFooter className="group-data-[collapsible=icon]:hidden bg-background">
                <div className="px-2 py-1 text-xs text-muted-foreground">
                    {totalTools} tools • No uploads
                </div>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
