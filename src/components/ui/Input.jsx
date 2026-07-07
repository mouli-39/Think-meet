import { forwardRef } from "react"
import { cn } from "../../utils/cn"

export const Input = forwardRef(function Input({ className, type = "text", error, ...props }, ref) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "h-10 w-full rounded-lg border bg-secondary-bg px-3.5 text-sm text-text-primary placeholder:text-text-muted transition-colors",
        "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary",
        error ? "border-danger focus:ring-danger/40 focus:border-danger" : "border-border-strong",
        className,
      )}
      {...props}
    />
  )
})

export const Textarea = forwardRef(function Textarea({ className, error, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "min-h-24 w-full rounded-lg border bg-secondary-bg px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition-colors resize-y",
        "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary",
        error ? "border-danger" : "border-border-strong",
        className,
      )}
      {...props}
    />
  )
})

export function Label({ className, children, ...props }) {
  return (
    <label className={cn("text-sm font-medium text-text-primary", className)} {...props}>
      {children}
    </label>
  )
}

export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        "h-10 w-full rounded-lg border border-border-strong bg-secondary-bg px-3 text-sm text-text-primary transition-colors",
        "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
})

// Field: labelled input with optional leading icon and error/hint text.
export const Field = forwardRef(function Field(
  { label, icon: Icon, error, hint, className, id, ...props },
  ref,
) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined)
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        )}
        <Input id={inputId} ref={ref} error={error} className={cn(Icon && "pl-10")} {...props} />
      </div>
      {error ? (
        <p className="text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="text-xs text-text-muted">{hint}</p>
      ) : null}
    </div>
  )
})
