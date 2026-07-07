import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, ArrowRight, Check } from 'lucide-react'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Field } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import * as api from '../../services/scheduleApi'
import { useAuthStore } from '../../store/authStore'

function strength(pw) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return score
}

const LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong']
const COLORS = ['', 'bg-danger', 'bg-warning', 'bg-primary', 'bg-success']

export default function SignupPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const s = strength(form.password)

  function update(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.password) {
      setError('All fields are required.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setLoading(true)
    try {
      const res = await api.register(form.name, form.email, form.password)
      login(res.data.user, res.data.accessToken)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start turning conversations into knowledge in minutes."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field
          label="Full name"
          icon={User}
          placeholder="Alex Rivera"
          value={form.name}
          onChange={update('name')}
        />
        <Field
          label="Work email"
          type="email"
          icon={Mail}
          placeholder="you@company.com"
          value={form.email}
          onChange={update('email')}
        />
        <div>
          <Field
            label="Password"
            type="password"
            icon={Lock}
            placeholder="Create a strong password"
            value={form.password}
            onChange={update('password')}
          />
          {form.password && (
            <div className="mt-2">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full ${i <= s ? COLORS[s] : 'bg-surface-2'}`}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{LABELS[s]} password</p>
            </div>
          )}
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <label className="flex items-start gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            required
            className="mt-0.5 h-4 w-4 rounded border-border accent-[var(--primary)]"
          />
          I agree to the Terms of Service and Privacy Policy.
        </label>
        <Button type="submit" size="lg" className="w-full gap-2" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </Button>
        <ul className="space-y-1.5 pt-2">
          {['No credit card required', 'Free 14-day Pro trial', 'Cancel anytime'].map((t) => (
            <li key={t} className="flex items-center gap-2 text-xs text-muted-foreground">
              <Check className="h-3.5 w-3.5 text-success" />
              {t}
            </li>
          ))}
        </ul>
      </form>
    </AuthLayout>
  )
}
