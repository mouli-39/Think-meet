import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { Button } from '../ui/Button'
import { cn } from '../../utils/cn'

const PLANS = [
  {
    name: 'Starter',
    monthly: 0,
    yearly: 0,
    desc: 'For individuals getting started.',
    features: ['5 meetings / month', 'Live transcription', 'Basic summaries', '7-day history'],
    cta: 'Get started',
  },
  {
    name: 'Pro',
    monthly: 24,
    yearly: 19,
    desc: 'For professionals who live in meetings.',
    features: [
      'Unlimited meetings',
      'Idea graph & semantic search',
      'Smart scheduling',
      'Unlimited history',
      'Priority support',
    ],
    cta: 'Start free trial',
    featured: true,
  },
  {
    name: 'Team',
    monthly: 39,
    yearly: 32,
    desc: 'For teams building shared knowledge.',
    features: [
      'Everything in Pro',
      'Shared workspaces',
      'Admin & roles',
      'SSO & SCIM',
      'SOC 2 reports',
    ],
    cta: 'Contact sales',
  },
]

export default function Pricing() {
  const [yearly, setYearly] = useState(true)

  return (
    <section id="pricing" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Pricing</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Simple pricing that scales with you
          </h2>
          <div className="mt-8 inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1">
            <button
              onClick={() => setYearly(false)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                !yearly ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
              )}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                yearly ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
              )}
            >
              Yearly
              <span className="ml-1 text-xs opacity-80">-20%</span>
            </button>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className={cn(
                'relative flex flex-col rounded-2xl border p-8',
                plan.featured
                  ? 'border-primary bg-surface shadow-lg shadow-primary/10'
                  : 'border-border bg-surface',
              )}
            >
              {plan.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                  Most popular
                </span>
              )}
              <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{plan.desc}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-foreground">
                  ${yearly ? plan.yearly : plan.monthly}
                </span>
                <span className="text-sm text-muted-foreground">/mo</span>
              </div>
              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                as={Link}
                to="/signup"
                variant={plan.featured ? 'primary' : 'outline'}
                className="mt-8 w-full justify-center"
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
