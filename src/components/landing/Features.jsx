import { motion } from 'framer-motion'
import {
  Mic, Network, FileText, CalendarClock, Search, ShieldCheck,
} from 'lucide-react'
import { Card } from '../ui/Card'

const FEATURES = [
  {
    icon: Mic,
    title: 'Real-time transcription',
    desc: 'Live, speaker-attributed transcripts with sub-second latency across 30+ languages.',
  },
  {
    icon: Network,
    title: 'Idea graphs',
    desc: 'Every meeting is automatically linked by themes and people across your knowledge graph.',
  },
  {
    icon: FileText,
    title: 'Instant summaries',
    desc: 'Decisions, action items, and key moments extracted the moment the call ends.',
  },
  {
    icon: CalendarClock,
    title: 'Smart scheduling',
    desc: 'Auto-detect follow-ups and draft calendar invites with the right people attached.',
  },
  {
    icon: Search,
    title: 'Semantic search',
    desc: 'Ask a question and jump straight to the exact moment it was discussed, across all meetings.',
  },
  {
    icon: ShieldCheck,
    title: 'Enterprise security',
    desc: 'SOC 2 Type II, end-to-end encryption, and granular retention controls by default.',
  },
]

export default function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Capabilities
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Everything you need to turn talk into thinking
          </h2>
          <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">
            ThinkMeet listens, structures, and connects your conversations so the ideas keep
            working long after the call ends.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <Card className="group h-full p-6 transition-colors hover:border-primary/40">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
                  {feature.desc}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
