import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui/Button'

export default function OtpPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || 'your email'
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [seconds, setSeconds] = useState(30)
  const inputs = useRef([])

  useEffect(() => {
    inputs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  function handleChange(i, val) {
    const digit = val.replace(/\D/g, '').slice(-1)
    const next = [...code]
    next[i] = digit
    setCode(next)
    if (digit && i < 5) inputs.current[i + 1]?.focus()
  }

  function handleKeyDown(i, e) {
    if (e.key === 'Backspace' && !code[i] && i > 0) {
      inputs.current[i - 1]?.focus()
    }
  }

  function handlePaste(e) {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (text) {
      const next = text.split('')
      while (next.length < 6) next.push('')
      setCode(next)
      inputs.current[Math.min(text.length, 5)]?.focus()
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    navigate('/dashboard')
  }

  const complete = code.every((d) => d !== '')

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={`We sent a 6-digit code to ${email}.`}
      footer={
        <>
          Wrong email?{' '}
          <Link to="/signup" className="font-medium text-primary hover:underline">
            Go back
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex justify-between gap-2" onPaste={handlePaste}>
          {code.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputs.current[i] = el)}
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="h-14 w-12 rounded-xl border border-border-strong bg-secondary-bg text-center text-xl font-semibold text-text-primary transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          ))}
        </div>
        <Button type="submit" size="lg" className="w-full gap-2" disabled={!complete}>
          Verify & continue
          <ArrowRight className="h-4 w-4" />
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {seconds > 0 ? (
            <>Resend code in {seconds}s</>
          ) : (
            <button
              type="button"
              onClick={() => setSeconds(30)}
              className="font-medium text-primary hover:underline"
            >
              Resend code
            </button>
          )}
        </p>
      </form>
    </AuthLayout>
  )
}
