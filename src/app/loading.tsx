export default function Loading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-5xl mx-auto px-6 py-12 space-y-10 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <div className="h-7 w-36 rounded bg-muted" />
            <div className="h-4 w-64 rounded bg-muted/70" />
          </div>
          <div className="h-9 w-full sm:w-72 rounded-md border bg-muted/40" />
        </div>

        {/* Tabs Skeleton */}
        <div className="flex items-center gap-6 border-b pb-3">
          {["w-12", "w-14", "w-14", "w-16", "w-24", "w-12"].map((width, idx) => (
            <div key={idx} className={`h-4 ${width} rounded bg-muted/70`} />
          ))}
        </div>

        {/* Tool Directory Skeleton */}
        <div className="space-y-8">
          {[3, 4].map((rows, groupIdx) => (
            <div key={groupIdx} className="space-y-3">
              <div className="h-3.5 w-20 rounded bg-muted/70" />
              <div className="border rounded-lg divide-y bg-card overflow-hidden">
                {Array.from({ length: rows }).map((_, rowIdx) => (
                  <div
                    key={rowIdx}
                    className="flex items-center justify-between gap-4 px-4 py-3.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0 flex-1">
                      <div className="h-4 w-40 rounded bg-muted shrink-0" />
                      <div className="h-3.5 w-56 max-w-full rounded bg-muted/60" />
                    </div>
                    <div className="h-4 w-4 rounded bg-muted/60 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}