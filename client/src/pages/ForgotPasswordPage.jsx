import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowRight, Loader2, KeyRound } from 'lucide-react'
import api from '../services/api'
import CaveVinesOverlay from '../components/pixel/CaveVinesOverlay'
import MossTerrarium from '../components/pixel/MossTerrarium'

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
      const extractedToken =
        res.data.resetToken ||
        (res.data.resetLink ? res.data.resetLink.split('/').pop() : '')
      setResetData({ ...res.data, resetToken: extractedToken })
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to process request.'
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
            • RECOVER TERMINAL ACCESS
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#A85A4A]/15 border border-[#A85A4A]/50 text-[#E0917E] text-xs font-mono">
            {error}
          </div>
        )}

        {resetData ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[#1DB954]/10 border border-[#1DB954]/45 text-xs font-mono space-y-2">
              <div className="flex items-center gap-2 text-[#1DB954] font-semibold">
                <KeyRound className="w-4 h-4" />
                <span>Simulated Reset Token (Dev Mode)</span>
              </div>
              <p className="text-[#8F9E94] text-[11px]">
                In local mode, the token is returned directly:
              </p>
              <div className="p-2.5 bg-[#0C100E] border border-[#242E28] rounded font-mono text-[11px] text-[#1DB954] break-all select-all">
                {resetData.resetToken}
              </div>
            </div>

            <Link
              to={`/reset-password?token=${resetData.resetToken}`}
              className="w-full bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-mono font-bold text-xs py-2.5 rounded-lg transition flex items-center justify-center gap-2"
            >
              <span>Proceed to Reset Password</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="font-mono text-xs text-[#8F9E94] leading-relaxed">
              Enter your registered email address. We will generate a secure
              password reset token.
            </p>

            <div>
              <label className="block text-[11px] font-mono text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8F9E94] absolute left-3 top-2.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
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
                  <span>Request Reset Token</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-6 text-center font-mono text-xs text-[#8F9E94]">
          Remember your password?{' '}
          <Link to="/login" className="text-[#1DB954] hover:underline font-medium">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
