import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../context/WorkspaceContext'
import CaveVinesOverlay from '../components/pixel/CaveVinesOverlay'
import MossTerrarium from '../components/pixel/MossTerrarium'
import PixelAvatar from '../components/pixel/PixelAvatar'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const { fetchWorkspaces } = useWorkspace()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (!email.trim() || !password) {
      setError('Please provide both email and password')
      return
    }
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      await fetchWorkspaces()
      navigate('/workspaces')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Invalid credentials. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async (demoEmail) => {
    setEmail(demoEmail)
    setPassword('Demo@123')
    setError('')
    setLoading(true)
    try {
      await login(demoEmail, 'Demo@123')
      await fetchWorkspaces()
      navigate('/workspaces')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to authenticate demo user.'
      )
    } finally {
      setLoading(false)
    }
  }

  const demoRoles = [
    { label: 'Owner', role: 'owner', seed: 'aarav', email: 'owner@roots.dev' },
    { label: 'Manager', role: 'manager', seed: 'priya', email: 'manager@roots.dev' },
    { label: 'Member', role: 'member', seed: 'rohan', email: 'member@roots.dev' },
  ]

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
            • CAVERN TERMINAL LOGIN
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#A85A4A]/15 border border-[#A85A4A]/50 text-[#E0917E] text-xs font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-mono text-[#8F9E94] uppercase tracking-wider">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-mono text-[#8F9E94] hover:text-[#1DB954] transition"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8F9E94] absolute left-3 top-2.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-[#EAEFEA] placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1DB954] hover:bg-[#1ED760] disabled:opacity-50 text-[#0A0D0B] font-mono font-bold text-xs py-2.5 rounded-lg transition flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-[#242E28]">
          <div className="flex items-center gap-2 mb-3.5">
            <div className="h-px flex-1 bg-[#242E28]" />
            <span className="text-[10px] uppercase font-mono tracking-widest text-[#8F9E94]">
              QUICK DEMO LOGIN
            </span>
            <div className="h-px flex-1 bg-[#242E28]" />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {demoRoles.map((demo) => (
              <button
                key={demo.role}
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin(demo.email)}
                className="relative flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-full bg-[#161B18] border border-[#242E28] hover:border-[#1DB954] text-[11px] font-mono text-[#EAEFEA] hover:text-[#1DB954] transition disabled:opacity-50"
              >
                <PixelAvatar seed={demo.seed} role={demo.role} size={20} />
                <span className="font-medium">{demo.label}</span>
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#1DB954] border-2 border-[#121614] animate-dot-pulse" />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 text-center font-mono text-xs text-[#8F9E94]">
          Need an account?{' '}
          <Link to="/register" className="text-[#1DB954] hover:underline font-medium">
            Register workspace
          </Link>
        </div>
      </div>
    </div>
  )
}
