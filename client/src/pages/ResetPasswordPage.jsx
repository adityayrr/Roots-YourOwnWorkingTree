import { useState } from 'react'
import { Link, useSearchParams, useParams } from 'react-router-dom'
import { Lock, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react'
import api from '../services/api'
import CaveVinesOverlay from '../components/pixel/CaveVinesOverlay'
import MossTerrarium from '../components/pixel/MossTerrarium'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const { token: paramToken } = useParams()
  const tokenFromUrl = paramToken || searchParams.get('token') || ''
  const [token, setToken] = useState(tokenFromUrl)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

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
        err.response?.data?.message ||
          'Failed to reset password. Token may be invalid or expired.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen text-[#EAEFEA] flex flex-col items-center justify-center px-4 py-14 relative">
      <CaveVinesOverlay variant="auth" />

      <div className="bg-[#121614] border border-[#1DB954]/45 rounded-xl px-8 pt-10 pb-8 max-w-md w-full relative z-10">
        <div className="-mt-16 mb-4 flex justify-center">
          <MossTerrarium variant="emblem" />
        </div>

        <div className="text-center mb-6">
          <Link to="/" className="inline-block group">
            <h1 className="font-brand font-extrabold text-4xl tracking-[0.25em] text-[#1DB954] group-hover:text-[#1ED760] transition">
              · ROOTS ·
            </h1>
          </Link>
          <p className="font-mono text-[11px] text-[#8F9E94] uppercase tracking-[0.2em] mt-2">
            • RESET CREDENTIALS
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#A85A4A]/15 border border-[#A85A4A]/50 text-[#E0917E] text-xs font-mono">
            {error}
          </div>
        )}

        {success ? (
          <div className="space-y-4 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#1DB954]/15 border border-[#1DB954]/45 text-[#1DB954] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="font-mono text-xs text-[#EAEFEA]">
              Your password has been successfully updated.
            </p>
            <Link
              to="/login"
              className="w-full bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-mono font-bold text-xs py-2.5 rounded-lg transition flex items-center justify-center gap-2"
            >
              <span>Back to Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Reset Token
              </label>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-xs font-mono text-[#EAEFEA] placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-[#8F9E94] uppercase tracking-wider mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8F9E94] absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-[#EAEFEA] placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8F9E94] absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-[#EAEFEA] placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1DB954] hover:bg-[#1ED760] disabled:opacity-50 text-[#0A0D0B] font-mono font-bold text-xs py-2.5 rounded-lg transition flex items-center justify-center gap-2"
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
