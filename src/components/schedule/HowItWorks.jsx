import { motion } from "framer-motion"
import { Calendar, Bot, Mic, Sparkles } from "lucide-react"
import { cn } from "../../utils/cn"

const STEPS = [
  {
    number: 1,
    icon: Calendar,
    title: "Schedule Meeting",
    description:
      "Create a meeting by selecting and providing the meeting details.",
  },
  {
    number: 2,
    icon: Bot,
    title: "Automatic Join",
    description:
      "ThinkMeet automatically joins the meeting.",
  },
  {
    number: 3,
    icon: Mic,
    title: "Live AI Transcription",
    description:
      "Capture conversations securely and generate live transcripts.",
  },
  {
    number: 4,
    icon: Sparkles,
    title: "AI Summary & Insights",
    description:
      "Generate concise summaries and downloadable reports.",
  },
]

export function HowItWorks() {
  return (
    <section className="relative mb-10 overflow-hidden rounded-2xl border border-border bg-surface card-shadow p-6 sm:p-8">
      <div className="pointer-events-none absolute -inset-x-20 -inset-y-40 bg-[radial-gradient(ellipse_at_center,var(--primary)_0%,transparent_70%)] opacity-[0.03]" />

      <div className="absolute left-[12.5%] right-[12.5%] top-[3.25rem] hidden h-px lg:block">
        <div className="h-full w-full bg-primary/10" />
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-primary via-brand-purple to-primary"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.4, ease: "easeInOut" }}
          style={{ transformOrigin: "left" }}
        />
      </div>

      <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.12 }}
            className="group relative flex flex-col items-center rounded-xl p-4 text-center transition-all duration-300 hover:bg-primary/[0.02]"
          >
            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-brand-purple/10 text-primary shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:from-primary/20 group-hover:to-brand-purple/20 group-hover:shadow-md">
                <step.icon className="h-6 w-6" />
              </div>
              <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface bg-primary text-[10px] font-bold text-primary-foreground shadow-sm">
                {step.number}
              </div>
            </div>

            <h3 className="mt-5 text-sm font-semibold text-text-primary">
              {step.title}
            </h3>

            <p className="mt-1.5 max-w-[200px] text-xs leading-relaxed text-text-secondary">
              {step.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
