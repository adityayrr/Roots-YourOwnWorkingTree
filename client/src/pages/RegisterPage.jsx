import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../context/WorkspaceContext'
import CaveVinesOverlay from '../components/pixel/CaveVinesOverlay'
import MossTerrarium from '../components/pixel/MossTerrarium'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const { fetchWorkspaces } = useWorkspace()
  const navigate = useNavigate()

  const validate = () => {
    const errs = {}
    if (!name.trim()) errs.name = 'Full name is required'
    if (!email.trim()) {
      errs.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please provide a valid email'
    }
    if (!password) {
      errs.password = 'Password is required'
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters'
    }
    if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setServerError('')
    setLoading(true)
    try {
      await register(name, email, password)
      await fetchWorkspaces()
      navigate('/workspaces')
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Registration failed. Please try again.'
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
            • CREATE CAVERN ACCOUNT
          </p>
        </div>

        {serverError && (
          <div className="mb-4 p-3 rounded-lg bg-[#A85A4A]/15 border border-[#A85A4A]/50 text-[#E0917E] text-xs font-mono">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#8F9E94] absolute left-3 top-2.5" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-[#EAEFEA] placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>
            {errors.name && (
              <p className="text-[11px] font-mono text-[#E0917E] mt-1">
                {errors.name}
              </p>
            )}
          </div>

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
            {errors.email && (
              <p className="text-[11px] font-mono text-[#E0917E] mt-1">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8F9E94] absolute left-3 top-2.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-[#EAEFEA] placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>
            {errors.password && (
              <p className="text-[11px] font-mono text-[#E0917E] mt-1">
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8F9E94] absolute left-3 top-2.5" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-[#EAEFEA] placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>
            {errors.confirmPassword && (
              <p className="text-[11px] font-mono text-[#E0917E] mt-1">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1DB954] hover:bg-[#1ED760] disabled:opacity-50 text-[#0A0D0B] font-mono font-bold text-xs py-2.5 rounded-lg transition flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center font-mono text-xs text-[#8F9E94]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#1DB954] hover:underline font-medium">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
