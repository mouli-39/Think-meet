import { cn } from "../../utils/cn"

const variants = {
  default: "bg-surface-2 text-text-secondary border-border",
  primary: "bg-primary/10 text-primary border-primary/20",
  success: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/10 text-warning border-warning/20",
  danger: "bg-danger/10 text-danger border-danger/20",
  purple: "bg-brand-purple/10 text-brand-purple border-brand-purple/20",
  blue: "bg-brand-blue/10 text-brand-blue border-brand-blue/20",
  cyan: "bg-brand-cyan/10 text-brand-cyan border-brand-cyan/20",
}

export function Badge({ className, variant = "default", children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}
