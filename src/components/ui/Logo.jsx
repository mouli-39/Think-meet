import { cn } from "../../utils/cn"
import logoSrc from "../../assests/video-meet.png"

export function Logo({ size = 32, className }) {
  return (
    <img
      src={logoSrc}
      alt="ThinkMeet"
      className={cn("inline-block object-contain", className)}
      style={{ width: size, height: size }}
    />
  )
}

export function LogoWordmark({ size = 32, onDark = false, className }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img
        src={logoSrc}
        alt="ThinkMeet"
        className="inline-block object-contain"
        style={{ width: size, height: size }}
      />
      <span
        className={cn(
          "text-lg font-semibold tracking-tight",
          onDark ? "text-white" : "text-text-primary",
        )}
      >
        Think<span className={onDark ? "text-white/90" : "gradient-text"}>Meet</span>
      </span>
    </div>
  )
}
