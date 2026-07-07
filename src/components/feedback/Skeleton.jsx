import { cn } from "../../utils/cn"

export function Skeleton({ className }) {
  return (
    <div
      className={cn(
        "rounded-md bg-surface-2 relative overflow-hidden",
        className,
      )}
    >
      <div
        className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite]"
        style={{
          background:
            "linear-gradient(90deg, transparent, color-mix(in srgb, var(--border-strong) 60%, transparent), transparent)",
        }}
      />
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 card-shadow">
      <div className="flex items-center justify-between">
        <Skeleton className="h-10 w-10 rounded-lg" />
        <Skeleton className="h-4 w-12" />
      </div>
      <Skeleton className="mt-4 h-7 w-20" />
      <Skeleton className="mt-2 h-4 w-32" />
    </div>
  )
}
