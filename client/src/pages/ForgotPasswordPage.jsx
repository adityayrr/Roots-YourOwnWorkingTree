import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowRight, Loader2, KeyRound } from 'lucide-react'
import api from '../services/api'
import VineDecoration from '../components/VineDecoration'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resetData, setResetData] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) {
      setError('Please provide your email address')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/forgot-password', { email })
      setResetData(res.data)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to process request.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-textPrimary flex flex-col items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-surface border border-border rounded-xl p-8 overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-3 overflow-hidden opacity-50">
          <VineDecoration />
        </div>

        <div className="text-center mt-2 mb-6">
          <Link to="/" className="inline-block group">
            <h1 className="font-brand text-3xl font-bold tracking-widest text-accent group-hover:text-accentHover transition">
              ROOTS
            </h1>
          </Link>
          <p className="font-mono text-xs text-textSecondary uppercase tracking-wider mt-2">
            Recover Access
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded bg-priorityHigh/10 border border-priorityHigh/40 text-priorityHigh text-xs font-mono">
            {error}
          </div>
        )}

        {resetData ? (
          <div className="space-y-4">
            <div className="p-4 rounded bg-accent/10 border border-accent/40 text-xs font-mono space-y-2">
              <div className="flex items-center gap-2 text-accent font-semibold">
                <KeyRound className="w-4 h-4" />
                <span>Simulated Reset Token (Dev Mode)</span>
              </div>
              <p className="text-textSecondary text-[11px]">
                In local mode, the token is returned directly:
              </p>
              <div className="p-2 bg-canvas rounded font-mono text-[11px] text-accent break-all select-all">
                {resetData.resetToken}
              </div>
            </div>

            <Link
              to={`/reset-password?token=${resetData.resetToken}`}
              className="w-full bg-accent hover:bg-accentHover text-canvas font-mono font-bold text-xs py-2.5 rounded transition flex items-center justify-center gap-2"
            >
              <span>Proceed to Reset Password</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="font-mono text-xs text-textSecondary leading-relaxed">
              Enter your registered email address. We will generate a secure
              password reset token.
            </p>

            <div>
              <label className="block text-xs font-mono text-textSecondary uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-textSecondary absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full bg-canvas border border-border rounded pl-9 pr-3 py-2 text-xs font-mono text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent hover:bg-accentHover disabled:opacity-50 text-canvas font-mono font-bold text-xs py-2.5 rounded transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Request Reset Token</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-6 text-center font-mono text-xs text-textSecondary">
          Remember your password?{' '}
          <Link to="/login" className="text-accent hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
