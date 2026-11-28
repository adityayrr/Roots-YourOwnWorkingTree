import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Lock, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react'
import api from '../services/api'
import VineDecoration from '../components/VineDecoration'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const tokenFromUrl = searchParams.get('token') || ''
  const [token, setToken] = useState(tokenFromUrl)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!token.trim()) {
      setError('Reset token is required')
      return
    }
    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setError('')
    setLoading(true)
    try {
      await api.post('/auth/reset-password', {
        resetToken: token,
        newPassword,
      })
      setSuccess(true)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to reset password. Token may be invalid or expired.'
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
            Reset Password
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded bg-priorityHigh/10 border border-priorityHigh/40 text-priorityHigh text-xs font-mono">
            {error}
          </div>
        )}

        {success ? (
          <div className="space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-accent/10 border border-accent/40 text-accent flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="font-mono text-xs text-textPrimary">
              Your password has been successfully updated.
            </p>
            <Link
              to="/login"
              className="w-full bg-accent hover:bg-accentHover text-canvas font-mono font-bold text-xs py-2.5 rounded transition flex items-center justify-center gap-2"
            >
              <span>Back to Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-textSecondary uppercase tracking-wider mb-1.5">
                Reset Token
              </label>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                className="w-full bg-canvas border border-border rounded px-3 py-2 text-xs font-mono text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-textSecondary uppercase tracking-wider mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-textSecondary absolute left-3 top-3" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full bg-canvas border border-border rounded pl-9 pr-3 py-2 text-xs font-mono text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-textSecondary uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-textSecondary absolute left-3 top-3" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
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
                  <span>Save New Password</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
