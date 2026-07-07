import { forwardRef } from "react"
import { cn } from "../../utils/cn"

const variants = {
  primary:
    "gradient-brand text-white shadow-sm hover:opacity-90 active:opacity-100 border border-transparent",
  secondary:
    "bg-surface text-text-primary border border-border-strong hover:bg-surface-2",
  outline:
    "bg-transparent text-text-primary border border-border-strong hover:bg-surface-2",
  ghost: "bg-transparent text-text-secondary hover:bg-surface-2 hover:text-text-primary border border-transparent",
  danger: "bg-danger text-white hover:opacity-90 border border-transparent",
  glass: "glass text-text-primary border border-border hover:border-border-strong",
}

const sizes = {
  sm: "h-8 px-3 text-sm gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-12 px-6 text-base gap-2 rounded-xl",
  icon: "h-10 w-10 rounded-lg",
  "icon-sm": "h-8 w-8 rounded-lg",
}

export const Button = forwardRef(function Button(
  { className, variant = "primary", size = "md", as: Comp = "button", children, ...props },
  ref,
) {
  return (
    <Comp
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center font-medium whitespace-nowrap transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 select-none",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  )
})
