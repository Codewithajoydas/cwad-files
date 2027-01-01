import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const QUICK_ROUTES = [
  { label: "XLS / XLSX to CSV", href: "/spreadsheet/to-csv" },
  { label: "Create ZIP", href: "/archive/zip" },
  { label: "Archive Converter", href: "/archive/convert" },
  { label: "JSON / CSV to SQL", href: "/data/to-sql" },
];

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md space-y-8">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Error 404
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Page not found
          </h1>
          <p className="text-sm text-muted-foreground">
            This route doesn&apos;t exist or may have moved. Head back to the
            directory or jump straight into a tool below.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button  size="sm">
            <Link href="/" className="gap-1.5 flex items-center">
              <ArrowLeft className="w-4 h-4" />
              Back to all tools
            </Link>
          </Button>
        </div>

        <div className="space-y-2 pt-2">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Popular tools
          </p>
          <div className="border rounded-lg divide-y bg-card overflow-hidden">
            {QUICK_ROUTES.map((route) => (
              <Link
                key={route.href}
                href={route.href}
                className="group flex items-center justify-between px-4 py-2.5 text-sm hover:bg-muted/50 transition-colors"
              >
                <span className="font-medium group-hover:underline underline-offset-4">
                  {route.label}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground opacity-50 group-hover:opacity-100 group-hover:text-foreground transition-opacity" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}