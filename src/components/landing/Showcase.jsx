import { motion } from 'framer-motion'
import { Network, MessageSquare, Zap } from 'lucide-react'

const STEPS = [
  {
    icon: MessageSquare,
    step: '01',
    title: 'Capture the conversation',
    desc: 'Join a live call or upload a recording. ThinkMeet transcribes every speaker in real time.',
  },
  {
    icon: Zap,
    step: '02',
    title: 'Extract the signal',
    desc: 'AI pulls decisions, action items, questions, and key moments into a clean summary.',
  },
  {
    icon: Network,
    step: '03',
    title: 'Connect the ideas',
    desc: 'Each meeting joins your idea graph, surfacing links between people, projects, and themes.',
  },
]

export default function Showcase() {
  return (
    <section id="how-it-works" className="relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            How it works
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            From spoken words to structured knowledge
          </h2>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              className="relative rounded-2xl border border-border bg-surface p-8"
            >
              <span className="text-5xl font-bold text-border-strong/60">{s.step}</span>
              <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-foreground">{s.title}</h3>
              <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
