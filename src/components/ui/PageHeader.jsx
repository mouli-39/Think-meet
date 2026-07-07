import { motion } from "framer-motion"
import { cn } from "../../utils/cn"

export function PageHeader({ title, description, actions, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", className)}
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary text-balance">{title}</h1>
        {description && <p className="mt-1 text-sm text-text-secondary text-pretty">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </motion.div>
  )
}

export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.3, ease: "easeOut" },
}

export function MotionPage({ children, className }) {
  return (
    <motion.div {...pageTransition} className={className}>
      {children}
    </motion.div>
  )
}
