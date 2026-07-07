import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Play, Sparkles, ArrowRight, FileText, CheckCircle2, Mic } from "lucide-react"
import { Button } from "../ui/Button"
import { Badge } from "../ui/Badge"

function Waveform({ bars = 40 }) {
  return (
    <div className="flex h-10 items-center gap-0.5">
      {Array.from({ length: bars }).map((_, i) => (
        <motion.span
          key={i}
          className="w-1 rounded-full gradient-brand"
          animate={{ height: [6, 8 + ((i * 7) % 28), 6] }}
          transition={{
            duration: 1 + ((i % 5) * 0.15),
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.04,
          }}
        />
      ))}
    </div>
  )
}

function PreviewCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: 8 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="relative mx-auto mt-14 max-w-5xl"
      style={{ perspective: 1000 }}
    >
      <div className="absolute -inset-4 -z-10 rounded-3xl gradient-brand opacity-20 blur-3xl" />
      <div className="overflow-hidden rounded-2xl border border-border bg-surface elevated-shadow">
        {/* window bar */}
        <div className="flex items-center gap-2 border-b border-border bg-secondary-bg px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-danger/70" />
            <span className="h-3 w-3 rounded-full bg-warning/70" />
            <span className="h-3 w-3 rounded-full bg-success/70" />
          </div>
          <div className="ml-3 flex items-center gap-2 rounded-md bg-surface-2 px-3 py-1 text-xs text-text-secondary">
            <Mic size={12} className="text-danger" />
            Recording — Q3 Roadmap Review
          </div>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-5 sm:p-5">
          {/* Transcript */}
          <div className="rounded-xl border border-border bg-secondary-bg p-4 sm:col-span-3">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                Live Transcript
              </p>
              <Waveform bars={22} />
            </div>
            <div className="space-y-3">
              {[
                { n: "Priya", c: "#3b82f6", t: "Engineering capacity is tight this quarter." },
                { n: "Alex", c: "#8b5cf6", t: "AI summarization is our key differentiator." },
                { n: "Sofia", c: "#10b981", t: "We're seeing a 22% lift in summary quality." },
              ].map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + i * 0.25 }}
                  className="flex gap-2.5"
                >
                  <span
                    className="mt-0.5 h-6 w-6 shrink-0 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                    style={{ background: m.c }}
                  >
                    {m.n[0]}
                  </span>
                  <div>
                    <p className="text-[11px] font-medium text-text-secondary">{m.n}</p>
                    <p className="text-xs text-text-primary">{m.t}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* AI summary */}
          <div className="rounded-xl border border-border bg-secondary-bg p-4 sm:col-span-2">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={14} className="text-primary" />
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                AI Summary
              </p>
            </div>
            <div className="space-y-2.5">
              {[
                "Summarization is top Q3 priority",
                "Mobile deferred to Q4",
                "22% model quality improvement",
              ].map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.3 + i * 0.2 }}
                  className="flex items-start gap-2 text-xs text-text-primary"
                >
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-success" />
                  {t}
                </motion.div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-surface-2 p-2.5 text-center">
                <p className="text-lg font-bold gradient-text">5</p>
                <p className="text-[10px] text-text-secondary">Action Items</p>
              </div>
              <div className="rounded-lg bg-surface-2 p-2.5 text-center">
                <p className="text-lg font-bold gradient-text">3</p>
                <p className="text-[10px] text-text-secondary">Decisions</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-32 sm:px-6 lg:px-8">
      {/* background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full gradient-brand opacity-[0.12] blur-[120px]" />
      </div>

      <div className="mx-auto max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 inline-flex"
        >
          <Badge variant="primary" className="px-3 py-1">
            <Sparkles size={13} /> AI Meeting Intelligence Platform
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-balance text-4xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-6xl"
        >
          Turn Every Meeting Into{" "}
          <span className="gradient-text">Actionable Intelligence</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-text-secondary"
        >
          ThinkMeet records, transcribes, summarizes, and organizes meetings automatically
          using AI — so your team can focus on the conversation, not the note-taking.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link to="/signup">
            <Button size="lg" className="group">
              Start Free Trial
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
            </Button>
          </Link>
          <Link to="/login">
            <Button size="lg" variant="secondary">
              <Play size={16} /> Watch Demo
            </Button>
          </Link>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 text-xs text-text-muted"
        >
          No credit card required · Free for up to 10 meetings/month
        </motion.p>
      </div>

      <PreviewCard />
    </section>
  )
}

export default Hero
