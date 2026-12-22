import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { mapAuthError, validateAuthForm } from '../lib/auth'
import { useSession } from '../lib/session'
import { getSupabase, isSupabaseConfigured } from '../lib/supabase'

type AuthMode = 'sign-in' | 'sign-up'

const modeOptions = [
  { value: 'sign-in', label: 'Sign in' },
  { value: 'sign-up', label: 'Sign up' },
] as const

const inputClass =
  'rounded-2xl border border-line bg-bg px-4 py-2.5 text-sm font-normal text-ink outline-none focus:border-primary'

export function AuthPage() {
  const { user } = useSession()
  const [mode, setMode] = useState<AuthMode>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  // A successful sign-in updates the session, which sends us home.
  if (user) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validationError = validateAuthForm(email, password)
    if (validationError) {
      setError(validationError)
      return
    }
    if (!isSupabaseConfigured) {
      setError(
        'Supabase is not configured yet. Copy .env.example to .env.local and add your project keys.',
      )
      return
    }

    setError(null)
    setSubmitting(true)
    try {
      const supabase = getSupabase()
      if (mode === 'sign-in') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (signInError) setError(mapAuthError(signInError.message))
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        })
        if (signUpError) {
          setError(mapAuthError(signUpError.message))
        } else if (!data.session) {
          setNeedsConfirmation(true)
        }
      }
    } catch {
      setError('Network hiccup — please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (needsConfirmation) {
    return (
      <main className="grid min-h-dvh place-items-center bg-bg px-6 text-ink">
        <div className="flex max-w-sm flex-col items-center gap-3 rounded-card bg-surface p-8 text-center shadow-sm">
          <span className="grid size-12 place-items-center rounded-full bg-blush text-2xl">💌</span>
          <h1 className="text-lg font-bold">Check your inbox</h1>
          <p className="text-sm text-ink-soft">
            We sent a confirmation link to <span className="font-medium text-ink">{email}</span>.
            Tap it, then sign in.
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-6 text-ink">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-sm flex-col gap-4 rounded-card bg-surface p-6 shadow-sm"
      >
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary text-xl text-on-primary">
            🔑
          </span>
          <h1 className="text-lg font-bold">foe-key</h1>
          <p className="text-xs text-ink-soft">a private little home for two</p>
        </div>

        <SegmentedControl
          options={modeOptions}
          value={mode}
          onChange={setMode}
          aria-label="Sign in or sign up"
        />

        <label className="flex flex-col gap-1 text-sm font-medium">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className={inputClass}
            placeholder="you@example.com"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            className={inputClass}
            placeholder="at least 6 characters"
          />
        </label>

        {error ? (
          <p role="alert" className="rounded-2xl bg-primary-soft px-4 py-2 text-sm text-ink">
            {error}
          </p>
        ) : null}

        <Button type="submit" loading={submitting} className="w-full">
          {mode === 'sign-in' ? 'Sign in' : 'Create account'}
        </Button>
      </form>
    </main>
  )
}
