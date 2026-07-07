import { motion } from 'framer-motion'
import LandingNav from '../components/landing/LandingNav'
import Hero from '../components/landing/Hero'
import Features from '../components/landing/Features'
import Showcase from '../components/landing/Showcase'
import Testimonials from '../components/landing/Testimonials'
import Pricing from '../components/landing/Pricing'
import Footer from '../components/landing/Footer'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { ArrowRight } from 'lucide-react'

function FinalCta() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-8 py-16 text-center sm:px-16">
          <div className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(60%_60%_at_50%_0%,rgba(99,102,241,0.18),transparent)]" />
          <h2 className="relative text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Stop taking notes. Start building knowledge.
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
            Join thousands of teams turning their meetings into a living, searchable idea graph.
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button as={Link} to="/signup" size="lg" className="gap-2">
              Get started free
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button as={Link} to="/login" variant="outline" size="lg">
              Sign in
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function LandingPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-background"
    >
      <LandingNav />
      <main>
        <Hero />
        <Features />
        <Showcase />
        <Testimonials />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </motion.div>
  )
}
