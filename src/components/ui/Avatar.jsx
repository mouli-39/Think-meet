import { cn } from "../../utils/cn"
import { initials } from "../../utils/cn"

const sizes = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
}

export function Avatar({ name = "", color, size = "md", className }) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold text-white shrink-0 ring-2 ring-surface",
        sizes[size],
        className,
      )}
      style={{ background: color || "linear-gradient(135deg,#8b5cf6,#3b82f6)" }}
      title={name}
    >
      {initials(name)}
    </div>
  )
}

export function AvatarGroup({ users = [], max = 4, size = "sm" }) {
  const shown = users.slice(0, max)
  const rest = users.length - max
  return (
    <div className="flex -space-x-2">
      {shown.map((u) => (
        <Avatar key={u.id} name={u.name} color={u.color} size={size} />
      ))}
      {rest > 0 && (
        <div
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-surface-2 text-text-secondary font-semibold ring-2 ring-surface",
            sizes[size],
          )}
        >
          +{rest}
        </div>
      )}
    </div>
  )
}
