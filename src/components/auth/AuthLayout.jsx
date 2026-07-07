import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogoWordmark } from '../ui/Logo'
import { ThemeToggle } from '../navigation/ThemeToggle'

const QUOTES = [
  'ThinkMeet remembers everything so you can focus on the conversation.',
  'ThinkMeet connects every meeting into your team\u2019s shared knowledge base.',
  'Search a year of calls in the time it takes to ask a question.',
]

export function AuthLayout({ title, subtitle, children, footer }) {
  const quote = QUOTES[new Date().getDate() % QUOTES.length]
  return (
    <div className="flex min-h-screen bg-background">
      {/* Left brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden p-12 lg:flex">
        <div className="pointer-events-none absolute inset-0 gradient-brand opacity-[0.92]" />
        <div className="pointer-events-none absolute inset-0 [background:radial-gradient(80%_60%_at_20%_10%,rgba(255,255,255,0.18),transparent)]" />
        <div className="relative">
          <Link to="/" className="inline-flex">
            <LogoWordmark onDark />
          </Link>
        </div>
        <motion.blockquote
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative max-w-md text-pretty text-2xl font-medium leading-snug text-white"
        >
          {`"${quote}"`}
        </motion.blockquote>
        <div className="relative text-sm text-white/70">
          Trusted by 12,000+ teams worldwide
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex w-full flex-col lg:w-1/2">
        <div className="flex items-center justify-between p-6">
          <Link to="/" className="lg:hidden">
            <LogoWordmark />
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-sm"
          >
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
