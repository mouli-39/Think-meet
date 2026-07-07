import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { Avatar } from '../ui/Avatar'

const TESTIMONIALS = [
  {
    quote:
      'ThinkMeet turned our chaotic standups into a searchable knowledge base. I find decisions in seconds now.',
    name: 'Priya Raman',
    role: 'VP Product, Northwind',
  },
  {
    quote:
      'The idea graph is genuinely novel. Seeing how themes connect across weeks of calls changed how we plan.',
    name: 'Marcus Lee',
    role: 'Founder, Loop Labs',
  },
  {
    quote:
      'We cut meeting follow-up time by 70%. Action items just appear, assigned to the right people.',
    name: 'Sofia Alvarez',
    role: 'Chief of Staff, Atlas',
  },
]

const LOGOS = ['Northwind', 'Loop Labs', 'Atlas', 'Vertex', 'Cobalt', 'Helio']

export default function Testimonials() {
  return (
    <section id="testimonials" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <p className="text-center text-sm font-medium uppercase tracking-widest text-muted-foreground">
          Trusted by fast-moving teams
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-70">
          {LOGOS.map((l) => (
            <span key={l} className="text-lg font-semibold tracking-tight text-muted-foreground">
              {l}
            </span>
          ))}
        </div>

        <div className="mt-20 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="flex flex-col rounded-2xl border border-border bg-surface p-7"
            >
              <div className="flex gap-0.5 text-warning">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-pretty leading-relaxed text-foreground">
                {`"${t.quote}"`}
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <Avatar name={t.name} size="sm" />
                <div>
                  <div className="text-sm font-semibold text-foreground">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}
