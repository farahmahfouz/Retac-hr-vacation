import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, Mail } from 'lucide-react'
import { useApp } from '../state/AppContext'

export default function Login() {
  const { signIn, user, mode } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('bedairm25@gmail.com')
  const [password, setPassword] = useState('Faroha12345')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/employees" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signIn(email.trim(), password)
      navigate('/employees', { replace: true })
    } catch (err) {
      setError(err?.message || 'Could not sign in. Check your email and password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-7 flex items-center justify-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand-600">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="6.5" stroke="white" strokeWidth="3.4" />
              <path d="M16 3.6v4.2M16 24.2v4.2" stroke="white" strokeWidth="3.4" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-[22px] font-extrabold tracking-tight text-brand-600">Metrixa</span>
        </div>

        <div className="card p-7">
          <h1 className="text-xl font-extrabold tracking-tight text-ink-900">Sign in to HR</h1>
          <p className="mt-1 text-sm text-ink-400">Leave management for your team.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="email">
                Work email
              </label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
                <input id="email" type="email" className="input pl-10" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" required />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
                <input id="password" type="password" className="input pl-10" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" required />
              </div>
            </div>

            {error ? <p className="rounded-xl bg-[#FDECEC] px-3.5 py-2.5 text-xs font-semibold text-[#C0392B]">{error}</p> : null}

            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? 'Signing in...' : 'Sign in'}
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-5 rounded-xl bg-canvas px-4 py-3 text-[11px] leading-relaxed text-ink-500">
            {mode === 'demo' ? (
              <>
                <span className="font-bold text-ink-700">Demo mode.</span> Any email and a password of 6 or more characters works. The sample data is stored in this browser only.
              </>
            ) : (
              <>
                <span className="font-bold text-ink-700">Firestore mode.</span> Sign in with a user you created in Firebase Authentication.
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
