import { useState } from "react"
import { cn } from "../../utils/cn"

const positions = {
  right: "left-full top-1/2 -translate-y-1/2 ml-2",
  top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
  bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
  left: "right-full top-1/2 -translate-y-1/2 mr-2",
}

export function Tooltip({ content, position = "top", children, disabled }) {
  const [show, setShow] = useState(false)
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
    >
      {children}
      {show && !disabled && (
        <span
          role="tooltip"
          className={cn(
            "pointer-events-none absolute z-50 whitespace-nowrap rounded-md border border-border bg-secondary-bg px-2.5 py-1 text-xs font-medium text-text-primary shadow-lg",
            positions[position],
          )}
        >
          {content}
        </span>
      )}
    </span>
  )
}
